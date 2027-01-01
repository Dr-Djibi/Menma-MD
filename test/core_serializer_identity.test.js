import test from 'node:test';
import assert from 'node:assert/strict';
import { lidCache, msgCache, groupCache, LimitedMap, TtlMap } from '../lib/core/cache.js';
import {
    decodeJid,
    getBotJid,
    getNumber,
    isBot,
    isDev,
    isMe,
    isOwner,
    resolveActorFromKey,
    resolveJid
} from '../lib/core/identity.js';
import { detectChatType, detectMessageType, serializeMessage, serializeRevoke } from '../lib/core/serializer.js';
import { AntiDelete, setAntiDeleteStatus } from '../Database/antidelete.js';
import { messages_delete } from '../lib/events/message_delete.js';

const BOT_NUM = '224600000001';
const OTHER_NUM = '224611111111';
const ADMIN_NUM = '224622222222';
const BOT_JID = `${BOT_NUM}@s.whatsapp.net`;
const OTHER_JID = `${OTHER_NUM}@s.whatsapp.net`;
const ADMIN_JID = `${ADMIN_NUM}@s.whatsapp.net`;
const GROUP_JID = '120363000000000001@g.us';

function createMockSock(sentMessages = []) {
    return {
        user: { id: `${BOT_NUM}:12@s.whatsapp.net`, lid: '999888777666555@lid' },
        config: {
            NOM_BOT: 'MENMA-MD',
            NOM_OWNER: 'Menma',
            OWNER: BOT_NUM,
            NUMERO_DEV: BOT_NUM
        },
        groupMetadata: async (jid) => ({
            id: jid,
            subject: 'Groupe Test',
            participants: [
                { id: BOT_JID, admin: 'admin' },
                { id: OTHER_JID, admin: null },
                { id: ADMIN_JID, admin: 'admin', lid: '111222333444555@lid' }
            ]
        }),
        sendMessage: async (dest, content, opts) => {
            sentMessages.push({ dest, content, opts });
            return { key: { id: `sent_${sentMessages.length}` } };
        }
    };
}

test('cache: LimitedMap évince le plus ancien et TtlMap expire proprement', async () => {
    const lm = new LimitedMap(2);
    lm.set('a', 1);
    lm.set('b', 2);
    assert.equal(lm.get('a'), 1); // rafraîchit 'a'
    lm.set('c', 3); // doit évincer 'b'
    assert.equal(lm.has('b'), false);
    assert.equal(lm.get('a'), 1);
    assert.equal(lm.get('c'), 3);

    const tm = new TtlMap(5, 30);
    tm.set('x', 42, 20);
    assert.equal(tm.get('x'), 42);
    await new Promise(r => setTimeout(r, 35));
    assert.equal(tm.get('x'), undefined);
    assert.equal(tm.has('x'), false);
});

test('identity: résout LID cache, participantAlt, remoteJidAlt, fromMe et rôles', () => {
    lidCache.clear();
    const sock = createMockSock();

    assert.equal(getBotJid(sock), BOT_JID);
    assert.equal(getNumber(`${BOT_NUM}:5@s.whatsapp.net`), BOT_NUM);
    assert.equal(isMe(BOT_JID, sock), true);
    assert.equal(isBot('999888777666555@lid', sock), true);
    assert.equal(isOwner(BOT_JID, sock), true);
    assert.equal(isDev(OTHER_JID, sock), false);

    // Résolution via altJid (apprend automatiquement dans lidCache)
    const resolved = resolveJid('123456789012345@lid', { altJid: `${OTHER_NUM}:3@s.whatsapp.net`, sock });
    assert.equal(resolved, OTHER_JID);
    assert.equal(decodeJid('123456789012345@lid'), OTHER_JID);

    // Règle critique : fromMe === true en DM renvoie TOUJOURS le bot, jamais remoteJid
    assert.equal(resolveActorFromKey({ remoteJid: OTHER_JID, fromMe: true, id: '1' }, sock), BOT_JID);
    // fromMe === false en DM renvoie l'interlocuteur
    assert.equal(resolveActorFromKey({ remoteJid: OTHER_JID, fromMe: false, id: '2' }, sock), OTHER_JID);
    // Groupe avec participantAlt LID -> PN
    assert.equal(
        resolveActorFromKey({
            remoteJid: GROUP_JID,
            fromMe: false,
            participant: '555666777888999@lid',
            participantAlt: ADMIN_JID,
            id: '3'
        }, sock),
        ADMIN_JID
    );
    // Statut sortant
    assert.equal(resolveActorFromKey({ remoteJid: 'status@broadcast', fromMe: true, id: '4' }, sock), BOT_JID);
});

test('serializer: reconnaît tous les types de messages, wrappers et citations fromMe', () => {
    const sock = createMockSock();

    assert.equal(detectChatType(GROUP_JID), 'group');
    assert.equal(detectChatType('status@broadcast'), 'status');
    assert.equal(detectChatType('120363000@newsletter'), 'newsletter');
    assert.equal(detectChatType(OTHER_JID), 'dm');

    assert.equal(detectMessageType({ conversation: 'salut' }).type, 'text');
    assert.equal(detectMessageType({ imageMessage: { caption: 'photo' } }).type, 'image');
    assert.equal(detectMessageType({ videoMessage: { caption: 'vid' } }).type, 'video');
    assert.equal(detectMessageType({ audioMessage: { ptt: false } }).type, 'audio');
    assert.equal(detectMessageType({ audioMessage: { ptt: true } }).type, 'ptt');
    assert.equal(detectMessageType({ stickerMessage: {} }).type, 'sticker');
    assert.equal(detectMessageType({ reactionMessage: { text: '🔥' } }).type, 'reaction');
    assert.equal(detectMessageType({ pollCreationMessageV3: { name: 'Vote?' } }).type, 'poll');

    const vo = detectMessageType({
        ephemeralMessage: {
            message: {
                viewOnceMessageV2: {
                    message: { imageMessage: { caption: 'secret' } }
                }
            }
        }
    });
    assert.equal(vo.type, 'image');
    assert.equal(vo.isViewOnce, true);
    assert.equal(vo.text, 'secret');

    const edited = detectMessageType({
        editedMessage: {
            message: { protocolMessage: { editedMessage: { conversation: 'modifié' } } }
        }
    });
    assert.equal(edited.type, 'text');
    assert.equal(edited.isEdited, true);
    assert.equal(edited.text, 'modifié');

    const serialized = serializeMessage({
        key: { remoteJid: OTHER_JID, fromMe: true, id: 'MSG_SELF_DM' },
        message: {
            extendedTextMessage: {
                text: 'réponse',
                contextInfo: {
                    stanzaId: 'QUOTED_OTHER',
                    participant: OTHER_JID,
                    quotedMessage: { conversation: 'message de autre' }
                }
            }
        }
    }, sock);

    assert.equal(serialized.sender.isMe, true);
    assert.equal(serialized.sender.jid, BOT_JID);
    assert.equal(serialized.quoted.sender.isMe, false);
    assert.equal(serialized.quoted.sender.jid, OTHER_JID);
    assert.equal(serialized.quoted.body, 'message de autre');

    const revoke = serializeRevoke({
        targetKey: { remoteJid: OTHER_JID, fromMe: true, id: 'R1' },
        actorKey: { remoteJid: OTHER_JID, fromMe: true, id: 'P1' },
        cachedMsg: { key: { remoteJid: OTHER_JID, fromMe: true, id: 'R1' }, message: { conversation: 'test' } },
        sock
    });
    assert.equal(revoke.author.isMe, true);
    assert.equal(revoke.actor.isMe, true);
    assert.equal(revoke.selfDeleted, true);
});

test('messages_delete: les 4 cas critiques auteur / suppresseur', async () => {
    await AntiDelete.sync();
    await setAntiDeleteStatus('all', 'global');
    groupCache.clear();
    msgCache.clear();
    global.antideleteCache = msgCache;
    global.msgCache = msgCache;

    // Cas 1 — DM : moi j'envoie & moi je supprime
    {
        const sent = [];
        const sock = createMockSock(sent);
        const msgId = 'CASE1_DM_SELF';
        msgCache.set(msgId, {
            key: { id: msgId, remoteJid: OTHER_JID, fromMe: true },
            message: { conversation: 'mon message privé' }
        });
        await messages_delete({
            keys: [{ id: msgId, remoteJid: OTHER_JID, fromMe: true }],
            actorKey: { id: 'PROTO1', remoteJid: OTHER_JID, fromMe: true }
        }, sock);
        assert.equal(sent.length, 2);
        assert.ok(sent[0].content.text.includes(`@${BOT_NUM} (Moi)`));
        assert.ok(!sent[0].content.text.includes('Effacé par'));
        assert.ok(!sent[0].content.text.includes(OTHER_NUM));
    }

    // Cas 2 — DM : l'autre envoie & l'autre supprime
    {
        const sent = [];
        const sock = createMockSock(sent);
        const msgId = 'CASE2_DM_OTHER';
        msgCache.set(msgId, {
            key: { id: msgId, remoteJid: OTHER_JID, fromMe: false },
            message: { conversation: 'son message privé' }
        });
        await messages_delete({
            keys: [{ id: msgId, remoteJid: OTHER_JID, fromMe: false }],
            actorKey: { id: 'PROTO2', remoteJid: OTHER_JID, fromMe: false }
        }, sock);
        assert.equal(sent.length, 2);
        assert.ok(sent[0].content.text.includes(`@${OTHER_NUM}`));
        assert.ok(!sent[0].content.text.includes('(Moi)'));
        assert.ok(!sent[0].content.text.includes('Effacé par'));
    }

    // Cas 3 — Groupe : l'autre envoie & admin supprime
    {
        const sent = [];
        const sock = createMockSock(sent);
        const msgId = 'CASE3_GC_ADMIN_DEL_OTHER';
        msgCache.set(msgId, {
            key: { id: msgId, remoteJid: GROUP_JID, fromMe: false, participant: OTHER_JID },
            message: { conversation: 'message membre' }
        });
        await messages_delete({
            keys: [{ id: msgId, remoteJid: GROUP_JID, fromMe: false, participant: OTHER_JID }],
            actorKey: { id: 'PROTO3', remoteJid: GROUP_JID, fromMe: false, participant: ADMIN_JID }
        }, sock);
        assert.equal(sent.length, 2);
        assert.ok(sent[0].content.text.includes(`*Auteur :* @${OTHER_NUM}`));
        assert.ok(sent[0].content.text.includes(`*Effacé par :* @${ADMIN_NUM}`));
        assert.ok(!sent[0].content.text.includes('(Moi)'));
    }

    // Cas 4 — Groupe : moi j'envoie & admin supprime
    {
        const sent = [];
        const sock = createMockSock(sent);
        const msgId = 'CASE4_GC_ADMIN_DEL_SELF';
        msgCache.set(msgId, {
            key: { id: msgId, remoteJid: GROUP_JID, fromMe: true, participant: BOT_JID },
            message: { conversation: 'mon message groupe' }
        });
        await messages_delete({
            keys: [{ id: msgId, remoteJid: GROUP_JID, fromMe: true, participant: BOT_JID }],
            actorKey: { id: 'PROTO4', remoteJid: GROUP_JID, fromMe: false, participant: ADMIN_JID }
        }, sock);
        assert.equal(sent.length, 2);
        assert.ok(sent[0].content.text.includes(`*Auteur :* @${BOT_NUM} (Moi)`));
        assert.ok(sent[0].content.text.includes(`*Effacé par :* @${ADMIN_NUM}`));
    }
});
