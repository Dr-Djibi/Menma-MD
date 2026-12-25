import test from 'node:test';
import assert from 'node:assert/strict';
import {
    containsBannedWord,
    containsLink,
    detectModeratedMediaType,
    hasBotInteractivePayload,
    hasBotSignatureContent,
    invalidateModerationCache,
    isBotMessageId,
    isGroupStatusPost,
    shouldThrottleSanction
} from '../lib/middlewares/moderation.js';
import { call } from '../lib/events/call.js';
import { Antibot, atbAddOrUpdateJid, atbUpdateAction } from '../Database/antibot.js';
import { Antigroupstatus, agsAddOrUpdateJid, agsUpdateAction } from '../Database/antigroupstatus.js';
import { Settings } from '../Database/settings.js';
import { LidStore } from '../Database/lid_store.js';
import { messages_upsert } from '../lib/events/message_upsert.js';
import '../commandes/outils.js';
import '../commandes/groupe.js';
import '../commandes/fun.js';
import { resolveCommand } from '../lib/core/registry.js';

test('antiword: respecte les limites de mots et ignore les accents sans faux positifs', () => {
    const banned = ['con', 'putain', 'idiot'];
    // Ne doit PAS bloquer des mots légitimes contenant "con"
    assert.equal(containsBannedWord('Bonjour je suis content', banned), false);
    assert.equal(containsBannedWord('Connexion réussie', banned), false);
    // Doit bloquer les vrais mots interdits (y compris accentués/majuscules)
    assert.equal(containsBannedWord('tu es un con', banned), true);
    assert.equal(containsBannedWord('CÔN !', banned), true);
    assert.equal(containsBannedWord('Putain de bug', banned), true);
    assert.equal(containsBannedWord('idiot', banned), true);
});

test('antilink: détecte URLs, WhatsApp/Telegram/Discord/raccourcisseurs sans faux positifs', () => {
    assert.equal(containsLink('https://example.com'), true);
    assert.equal(containsLink('rejoins chat.whatsapp.com/AbCdEf'), true);
    assert.equal(containsLink('t.me/moncanal'), true);
    assert.equal(containsLink('discord.gg/abc123'), true);
    assert.equal(containsLink('fb.watch/xyz'), true);
    assert.equal(containsLink('bit.ly/short'), true);
    // Ne doit PAS bloquer du texte normal
    assert.equal(containsLink("c.est cool merci"), false);
    assert.equal(containsLink("Salut tout le monde !"), false);
});

test('antimedia: détecte les médias cachés dans viewOnce, ephemeral et ptt', () => {
    assert.equal(
        detectModeratedMediaType({
            ephemeralMessage: {
                message: {
                    viewOnceMessageV2: {
                        message: { imageMessage: { caption: 'secret' } }
                    }
                }
            }
        }),
        'image'
    );
    assert.equal(
        detectModeratedMediaType({ audioMessage: { ptt: true } }),
        'audio'
    );
    assert.equal(
        detectModeratedMediaType({ conversation: 'salut' }),
        null
    );
});

test('sanctionLock: empêche les doubles sanctions sur burst parallèle', () => {
    const grp = '120363999000@g.us';
    const user = '224600123456@s.whatsapp.net';
    assert.equal(shouldThrottleSanction(grp, user), false);
    assert.equal(shouldThrottleSanction(grp, user), true);
});

test('call: respecte les settings isolés par sous-session et rejette toutes les offres', async () => {
    const rejected = [];
    const messages = [];
    const subSock = {
        user: { id: '224600000001@s.whatsapp.net' },
        getSettings: async () => ({ anticall: 'oui' }),
        rejectCall: async (id, from) => rejected.push({ id, from }),
        sendMessage: async (to, content) => messages.push({ to, content })
    };

    await call(subSock, [
        { id: 'c1', from: '224611111111@s.whatsapp.net', status: 'offer' },
        { id: 'c2', from: '224622222222@s.whatsapp.net', status: 'offer' },
        { id: 'c3', from: '224633333333@s.whatsapp.net', status: 'accept' }
    ]);

    assert.equal(rejected.length, 2);
    assert.equal(messages.length, 2);

    // Sous-session avec anticall='non' ne doit rien rejeter
    const silentSock = {
        getSettings: async () => ({ anticall: 'non' }),
        rejectCall: async () => { throw new Error('Should not reject'); }
    };
    await call(silentSock, [{ id: 'c4', from: '224644444444@s.whatsapp.net', status: 'offer' }]);
});

test('antibot: détecte les bots Baileys v6/v7 (3EB0), legacy (BAE5/BAES), forks et payloads interactifs sans faux positif Android/iOS/Desktop', () => {
    assert.equal(isBotMessageId('BAE5A1B2C3D4E5F6'), true);
    assert.equal(isBotMessageId('BAE5A1B2C3D4E5F61234'), true);
    assert.equal(isBotMessageId('BAES1234567890AB'), true);
    assert.equal(isBotMessageId('XXBAES12345678'), true);
    // Baileys v6.6+ / v7.x generateMessageIDV2 (22 chars) & generateMessageID (40 chars)
    assert.equal(isBotMessageId('3EB0A1B2C3D4E5F6123456'), true);
    assert.equal(isBotMessageId('3EB0A1B2C3D4E5F61234567890ABCDEF12345678'), true);
    assert.equal(isBotMessageId('OVL_1234567890'), true);
    // Clients officiels natifs (ne doivent PAS être bloqués)
    assert.equal(isBotMessageId('A1B2C3D4E5F60718293A4B5C6D7E8F90'), false); // Android 32 hex
    assert.equal(isBotMessageId('3AA1B2C3D4E5F6071829'), false);             // iOS 3A + 18 hex
    assert.equal(isBotMessageId('3FA1B2C3D4E5F6071829'), false);             // Desktop 3F + 18 hex
    assert.equal(isBotMessageId('A1B2C3D4E5F6071829'), false);               // Desktop 18 hex
    assert.equal(isBotMessageId(''), false);

    assert.equal(hasBotInteractivePayload({ buttonsMessage: { contentText: 'Menu' } }), true);
    assert.equal(hasBotInteractivePayload({ conversation: 'Bonjour' }), false);
    assert.equal(hasBotSignatureContent({}, '> ᴘᴏᴡᴇʀᴇᴅ ʙʏ ᴍᴇɴᴍᴀ-ᴍᴅ'), true);
    assert.equal(hasBotSignatureContent({}, 'Menu', { forwardedNewsletterMessageInfo: { newsletterJid: '120363422819608360@newsletter' } }), true);
    assert.equal(hasBotSignatureContent({}, 'Salut ça va ?'), false);
});

test('antibot + antigroupstatus: fonctionne en groupe LID (p.id = @lid, p.phoneNumber = @s.whatsapp.net) et supprime les statuts de groupe avec groupStatus: true', async () => {
    await new Promise(r => setTimeout(r, 600));
    const groupJid = '120363919191919@g.us';
    const botLid = '900000000000001@lid';
    const botPn = '224600000001@s.whatsapp.net';
    const offenderLid = '900000000000002@lid';
    const offenderPn = '224699999999@s.whatsapp.net';

    await atbAddOrUpdateJid(groupJid, 'oui');
    await atbUpdateAction(groupJid, 'kick');
    await agsAddOrUpdateJid(groupJid, 'oui');
    await agsUpdateAction(groupJid, 'supp');
    invalidateModerationCache(groupJid);

    const deletedCalls = [];
    const kickedCalls = [];

    const mockMenma = {
        user: { id: '224600000001:2@s.whatsapp.net' },
        config: { OWNER: '224600000001', NUMERO_DEV: ['224600000001'] },
        groupMetadata: async () => ({
            id: groupJid,
            addressingMode: 'lid',
            subject: 'LID Security Group',
            participants: [
                { id: botLid, phoneNumber: botPn, admin: 'admin' },
                { id: offenderLid, phoneNumber: offenderPn, admin: null }
            ]
        }),
        sendMessage: async (jid, content, options) => {
            if (content?.delete) deletedCalls.push({ jid, key: content.delete, options });
            return { key: { id: 'OUT_1' } };
        },
        groupParticipantsUpdate: async (jid, participants, action) => {
            kickedCalls.push({ jid, participants, action });
            return participants.map(p => ({ status: '200', jid: p }));
        },
        sendPresenceUpdate: async () => {}
    };

    // 1. Un autre bot Baileys v7 envoie un message (3EB0...) dans le groupe LID
    await messages_upsert({
        type: 'notify',
        messages: [{
            key: { remoteJid: groupJid, fromMe: false, id: '3EB0ABCDEF123456789012', participant: offenderLid },
            message: { conversation: 'Pong 12ms' },
            messageTimestamp: Math.floor(Date.now() / 1000)
        }]
    }, mockMenma);

    assert.equal(deletedCalls.length, 1);
    assert.equal(deletedCalls[0].key.id, '3EB0ABCDEF123456789012');
    assert.equal(kickedCalls.length, 1);
    // Doit expulser avec le JID canonique @lid du groupe !
    assert.deepEqual(kickedCalls[0].participants, [offenderLid]);

    // 2. Un autre membre poste un Statut de Groupe (groupStatusMessageV2)
    const offender2Lid = '900000000000003@lid';
    mockMenma.groupMetadata = async () => ({
        id: groupJid,
        addressingMode: 'lid',
        subject: 'LID Security Group',
        participants: [
            { id: botLid, phoneNumber: botPn, admin: 'admin' },
            { id: offender2Lid, phoneNumber: '224688888888@s.whatsapp.net', admin: null }
        ]
    });

    const gsMsg = {
        key: { remoteJid: groupJid, fromMe: false, id: 'A1B2C3D4E5F60718293A4B5C6D7E8F90', participant: offender2Lid },
        isGroupStatus: true,
        message: {
            groupStatusMessageV2: {
                message: { extendedTextMessage: { text: 'Mon statut de groupe interdit' } }
            }
        },
        messageTimestamp: Math.floor(Date.now() / 1000)
    };
    assert.equal(isGroupStatusPost(gsMsg), true);

    await messages_upsert({ type: 'notify', messages: [gsMsg] }, mockMenma);

    assert.equal(deletedCalls.length, 2);
    assert.equal(deletedCalls[1].key.id, 'A1B2C3D4E5F60718293A4B5C6D7E8F90');
    assert.equal(deletedCalls[1].options?.groupStatus, true, 'Group status deletion MUST pass { groupStatus: true }');

    // 3. Un autre bot Menma-MD (même connecté sur le compte d'un autre admin ou dev secondaire !) est bloqué,
    // tandis qu'un message humain d'admin (ID Android 32 hex sans signature bot) passe librement
    const adminWithBotLid = '900000000000004@lid';
    mockMenma.groupMetadata = async () => ({
        id: groupJid,
        addressingMode: 'lid',
        subject: 'LID Security Group',
        participants: [
            { id: botLid, phoneNumber: botPn, admin: 'admin' },
            { id: adminWithBotLid, phoneNumber: '224625968097@s.whatsapp.net', admin: 'admin' }
        ]
    });

    // 3a. Message humain envoyé depuis téléphone Android par l'admin/owner -> AUTORISÉ
    await messages_upsert({
        type: 'notify',
        messages: [{
            key: { remoteJid: groupJid, fromMe: false, id: 'F1E2D3C4B5A69788796A5B4C3D2E1F00', participant: adminWithBotLid },
            message: { conversation: 'Salut l équipe, je parle depuis mon téléphone' },
            messageTimestamp: Math.floor(Date.now() / 1000)
        }]
    }, mockMenma);
    assert.equal(deletedCalls.length, 2, 'Human phone message from admin must NOT be blocked');

    // 3b. Message généré par un second bot Menma-MD sur le compte de cet admin -> BLOQUÉ (supprimé + demote + kick)
    await messages_upsert({
        type: 'notify',
        messages: [{
            key: { remoteJid: groupJid, fromMe: false, id: '3EB0998877665544332211', participant: adminWithBotLid },
            message: { extendedTextMessage: { text: '╭──〔 🤖 𝙼𝙴𝙽𝙼𝙰-𝙼𝙳 〕──⬣\n> ᴘᴏᴡᴇʀᴇᴅ ʙʏ ᴍᴇɴᴍᴀ-ᴍᴅ' } },
            messageTimestamp: Math.floor(Date.now() / 1000)
        }]
    }, mockMenma);
    assert.equal(deletedCalls.length, 3, 'Secondary Menma-MD bot message must be deleted even on admin/dev account');
    assert.equal(deletedCalls[2].key.id, '3EB0998877665544332211');
});

test('kick, kickall et del: gèrent nativement les groupes LID et les statuts de groupe', async () => {
    const groupJid = '120363828282828@g.us';
    const botLid = '800000000000001@lid';
    const adminLid = '800000000000002@lid';
    const member1Lid = '800000000000003@lid';
    const member2Lid = '800000000000004@lid';

    const participants = [
        { id: botLid, phoneNumber: '224600000001@s.whatsapp.net', admin: 'admin' },
        { id: adminLid, phoneNumber: '224600000002@s.whatsapp.net', admin: 'admin' },
        { id: member1Lid, phoneNumber: '224600000003@s.whatsapp.net', admin: null },
        { id: member2Lid, phoneNumber: '224600000004@s.whatsapp.net', admin: null }
    ];

    const updates = [];
    const deletes = [];
    const mockMenma = {
        user: { id: '224600000001:1@s.whatsapp.net' },
        config: { OWNER: '224600000001', NUMERO_DEV: ['224600000001'] },
        groupMetadata: async () => ({ id: groupJid, addressingMode: 'lid', participants }),
        groupParticipantsUpdate: async (jid, list, action) => {
            updates.push({ jid, list, action });
            return list.map(j => ({ status: '200', jid: j }));
        },
        sendMessage: async (jid, content, opts) => {
            if (content?.delete) deletes.push({ jid, key: content.delete, opts });
            return { key: { id: 'DEL_OK' } };
        }
    };

    // 1. .kick sur un numéro résolu vers un participant @lid doit envoyer member1Lid à WhatsApp
    const kickCmd = resolveCommand('kick');
    assert.ok(kickCmd);
    await kickCmd.fonction(groupJid, mockMenma, {
        verif_Gp: true,
        verif_Admin: true,
        verif_menmaAdmin: true,
        is_Owner: false,
        mr: ['224600000003@s.whatsapp.net'],
        raw_participants: participants,
        repondre: async () => {}
    });
    assert.equal(updates.length, 1);
    assert.deepEqual(updates[0].list, [member1Lid]);

    // 2. .kickall doit expulser uniquement les non-admins avec leurs IDs @lid canoniques
    const kickallCmd = resolveCommand('kickall');
    assert.ok(kickallCmd);
    await kickallCmd.fonction(groupJid, mockMenma, {
        verif_Gp: true,
        verif_menmaAdmin: true,
        is_Owner: true,
        repondre: async () => {}
    });
    assert.equal(updates.length, 2);
    assert.deepEqual(updates[1].list, [member1Lid, member2Lid]);

    // 3. .del par un admin de groupe sur un Statut de Groupe doit passer { groupStatus: true }
    const delCmd = resolveCommand('del');
    assert.ok(delCmd);
    await delCmd.fonction(groupJid, mockMenma, {
        verif_Gp: true,
        verif_Admin: true,
        verif_menmaAdmin: true,
        premium_id: false,
        repondre: async () => {},
        ms: {
            message: {
                ephemeralMessage: {
                    message: {
                        extendedTextMessage: {
                            text: '.del',
                            contextInfo: {
                                stanzaId: 'GS_POST_77',
                                participant: member1Lid,
                                isGroupStatus: true,
                                quotedMessage: { groupStatusMessageV2: { message: { extendedTextMessage: { text: 'Spam GS' } } } }
                            }
                        }
                    }
                }
            }
        }
    });
    assert.equal(deletes.length, 1);
    assert.equal(deletes[0].key.id, 'GS_POST_77');
    assert.equal(deletes[0].opts?.groupStatus, true);
});
