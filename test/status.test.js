import test from 'node:test';
import assert from 'node:assert/strict';
import {
    getBotJid,
    getStatusParticipants,
    postStatusToWhatsApp,
    deleteStatusFromWhatsApp,
    syncIncomingOwnStatus,
    postGroupStatusToWhatsApp,
    deleteGroupStatusFromWhatsApp,
    getTrackedStatuses,
    clearTrackedStatuses,
    getTrackedGroupStatuses,
    clearTrackedGroupStatuses
} from '../commandes/status.js';
import { resolveCommand } from '../lib/core/registry.js';

test('getBotJid extracts normalized JID correctly from sock user object', () => {
    const mockMenma = { user: { id: '123456789:12@s.whatsapp.net' } };
    const botJid = getBotJid(mockMenma);
    assert.equal(botJid, '123456789@s.whatsapp.net');
});

test('getStatusParticipants includes bot JID and target JIDs', () => {
    const mockMenma = {
        user: { id: '123456789@s.whatsapp.net' },
        store: {
            contacts: {
                '111@s.whatsapp.net': { id: '111@s.whatsapp.net' }
            }
        }
    };
    const participants = getStatusParticipants(mockMenma, ['222@s.whatsapp.net']);
    assert.ok(participants.includes('123456789@s.whatsapp.net'));
    assert.ok(participants.includes('111@s.whatsapp.net'));
    assert.ok(participants.includes('222@s.whatsapp.net'));
});

test('postStatusToWhatsApp passes correct Baileys v7 options (statusJidList, broadcast, hex backgroundColor, no participant)', async () => {
    let sentTo = null;
    let sentContent = null;
    let sentOptions = null;

    const mockMenma = {
        user: { id: '123456789@s.whatsapp.net' },
        sendMessage: async (jid, content, options) => {
            sentTo = jid;
            sentContent = content;
            sentOptions = options;
            return { key: { id: 'test_id' } };
        }
    };

    await postStatusToWhatsApp(mockMenma, { text: 'Hello Status', backgroundColor: 0xff128c7e, font: 2 });

    assert.equal(sentTo, 'status@broadcast');
    assert.equal(sentContent.text, 'Hello Status');
    assert.equal(sentContent.backgroundColor, undefined);
    assert.equal(sentContent.font, undefined);
    assert.equal(sentOptions.broadcast, true);
    assert.equal(sentOptions.participant, undefined);
    assert.equal(sentOptions.backgroundColor, '#128c7e');
    assert.equal(sentOptions.font, 2);
    assert.ok(Array.isArray(sentOptions.statusJidList));
    assert.ok(sentOptions.statusJidList.includes('123456789@s.whatsapp.net'));
});

test('messages_upsert resolves author correctly for status@broadcast without returning Inconnu ()', async () => {
    const { messages_upsert } = await import('../lib/events/message_upsert.js');

    const logs = [];
    const origLog = console.log;
    console.log = (...args) => {
        logs.push(args.join(' '));
        origLog(...args);
    };

    try {
        const mockMenma = {
            user: { id: '224612414116@s.whatsapp.net' },
            config: {
                NOM_BOT: 'MENMA-MD',
                NOM_OWNER: 'Dr Djibi',
                OWNER: '224612414116',
                NUMERO_DEV: '224612414116',
                PREFIX: '🔮'
            },
            sendMessage: async () => ({})
        };

        // 1. Outgoing status message (fromMe = true, key.participant undefined)
        const outgoingStatusPayload = {
            type: 'notify',
            messages: [{
                key: {
                    remoteJid: 'status@broadcast',
                    fromMe: true,
                    id: 'STATUS_TEST_1'
                },
                message: {
                    extendedTextMessage: { text: 'salut' }
                },
                messageTimestamp: Math.floor(Date.now() / 1000)
            }]
        };

        await messages_upsert(outgoingStatusPayload, mockMenma);

        const outgoingAuthorLog = logs.find(l => l.includes('AUTEUR'));
        assert.ok(outgoingAuthorLog, 'Log should contain AUTEUR line');
        assert.ok(!outgoingAuthorLog.includes('Inconnu ()'), 'Outgoing status author should not be Inconnu ()');
        assert.ok(outgoingAuthorLog.includes('224612414116'), 'Outgoing status author should contain bot/owner number');

        // 2. Incoming status message from contact (fromMe = false, key.participant defined)
        logs.length = 0;
        const incomingStatusPayload = {
            type: 'notify',
            messages: [{
                key: {
                    remoteJid: 'status@broadcast',
                    fromMe: false,
                    participant: '237692227432@s.whatsapp.net',
                    id: 'STATUS_TEST_2'
                },
                pushName: 'Vanina',
                message: {
                    extendedTextMessage: { text: 'Je ne pense pas' }
                },
                messageTimestamp: Math.floor(Date.now() / 1000)
            }]
        };

        await messages_upsert(incomingStatusPayload, mockMenma);

        const incomingAuthorLog = logs.find(l => l.includes('AUTEUR'));
        assert.ok(incomingAuthorLog, 'Log should contain AUTEUR line');
        assert.ok(!incomingAuthorLog.includes('Inconnu ()'), 'Incoming status author should not be Inconnu ()');
        assert.ok(incomingAuthorLog.includes('Vanina'), 'Incoming status author should contain pushName');
        assert.ok(incomingAuthorLog.includes('237692227432'), 'Incoming status author should contain participant number');
    } finally {
        console.log = origLog;
    }
});

test('postStatusToWhatsApp records status and deleteStatusFromWhatsApp sends revoke to status@broadcast', async () => {
    const sentCalls = [];
    const mockMenma = {
        sessionId: 'test_status_session',
        user: { id: '224612414116:1@s.whatsapp.net' },
        sendMessage: async (jid, content, options) => {
            sentCalls.push({ jid, content, options });
            return { key: { remoteJid: jid, fromMe: true, id: `STATUS_ID_${sentCalls.length}` } };
        }
    };

    clearTrackedStatuses(mockMenma);
    const posted = await postStatusToWhatsApp(mockMenma, { text: 'Test Status' });
    assert.equal(posted.key.id, 'STATUS_ID_1');

    const tracked = getTrackedStatuses(mockMenma);
    assert.equal(tracked.length, 1);
    assert.equal(tracked[0].key.id, 'STATUS_ID_1');

    await deleteStatusFromWhatsApp(mockMenma, tracked[0].key);
    assert.equal(sentCalls.length, 2);
    assert.equal(sentCalls[1].jid, 'status@broadcast');
    assert.equal(sentCalls[1].content.delete.id, 'STATUS_ID_1');
    assert.equal(sentCalls[1].content.delete.remoteJid, 'status@broadcast');
    assert.equal(sentCalls[1].options.broadcast, true);
    assert.ok(sentCalls[1].options.statusJidList.includes('224612414116@s.whatsapp.net'));

    clearTrackedStatuses(mockMenma);
});

test('delstatus and delallstatus commands and aliases are registered', () => {
    assert.ok(resolveCommand('delstatus'));
    assert.ok(resolveCommand('delstatut'));
    assert.ok(resolveCommand('delallstatus'));
    assert.ok(resolveCommand('clearstatus'));
    assert.ok(resolveCommand('permstatus'));
    assert.ok(resolveCommand('sendstatus'));
    assert.ok(resolveCommand('gcstatus'));
    assert.ok(resolveCommand('delgcstatus'));
});

test('syncIncomingOwnStatus tracks phone-posted statuses and deleteStatusFromWhatsApp omits bogus PN participant', async () => {
    const sentCalls = [];
    const mockMenma = {
        sessionId: 'test_phone_sync_session',
        user: { id: '224612414116:1@s.whatsapp.net' },
        sendMessage: async (jid, content, options) => {
            sentCalls.push({ jid, content, options });
            return { key: { remoteJid: jid, fromMe: true, id: 'REVOKED' } };
        }
    };
    clearTrackedStatuses(mockMenma);

    syncIncomingOwnStatus(mockMenma, {
        key: { remoteJid: 'status@broadcast', fromMe: true, id: 'PHONE_STATUS_1', participant: '101387769745448@lid' },
        message: { extendedTextMessage: { text: 'Posted from phone' } }
    });

    const tracked = getTrackedStatuses(mockMenma);
    assert.equal(tracked.length, 1);
    assert.equal(tracked[0].key.id, 'PHONE_STATUS_1');
    assert.equal(tracked[0].key.participant, '101387769745448@lid');

    await deleteStatusFromWhatsApp(mockMenma, tracked[0].key);
    assert.equal(sentCalls[0].content.delete.participant, '101387769745448@lid');
    clearTrackedStatuses(mockMenma);
});

test('postGroupStatusToWhatsApp and deleteGroupStatusFromWhatsApp pass groupStatus: true for Baileys v7.3.1', async () => {
    const calls = [];
    const groupJid = '120363111222333@g.us';
    const mockMenma = {
        sessionId: 'test_gc_status_session',
        user: { id: '224612414116:1@s.whatsapp.net' },
        sendMessage: async (jid, content, options) => {
            calls.push({ jid, content, options });
            return { key: { remoteJid: jid, fromMe: true, id: `GC_STATUS_${calls.length}` } };
        }
    };
    clearTrackedGroupStatuses(mockMenma, groupJid);

    const posted = await postGroupStatusToWhatsApp(mockMenma, groupJid, { text: 'Annonce Groupe' }, { backgroundColor: '#1d6ef5', font: 1 });
    assert.equal(calls[0].jid, groupJid);
    assert.equal(calls[0].options.groupStatus, true);
    assert.equal(calls[0].options.backgroundColor, '#1d6ef5');
    assert.equal(getTrackedGroupStatuses(mockMenma, groupJid).length, 1);

    await deleteGroupStatusFromWhatsApp(mockMenma, groupJid, posted.key);
    assert.equal(calls[1].jid, groupJid);
    assert.equal(calls[1].content.delete.id, 'GC_STATUS_1');
    assert.equal(calls[1].options.groupStatus, true);
    clearTrackedGroupStatuses(mockMenma, groupJid);
});
