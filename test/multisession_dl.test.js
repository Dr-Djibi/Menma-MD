import test from 'node:test';
import assert from 'node:assert/strict';
import {
    ConnectedSession,
    connectSession,
    updateSessionConfig,
    getSessionSettings,
    deleteConnectedSession
} from '../Database/connected_sessions.js';
import { getSettings } from '../Database/settings.js';
import sessionManager from '../lib/sessionManager.js';
import { loadPlugins, conflicts, resolveCommand } from '../lib/core/registry.js';

test('multi-session: isolation complète des réglages entre sessions et bot principal', async () => {
    await ConnectedSession.sync();
    const mainBefore = await getSettings();

    const sA = 'TEST_ISO_SESSION_A';
    const sB = 'TEST_ISO_SESSION_B';

    await connectSession(sA, '224600000010@s.whatsapp.net', { botName: 'BotA', prefix: '!', ownerNumber: '224600000010' });
    await connectSession(sB, '224600000020@s.whatsapp.net', { botName: 'BotB', prefix: '#', ownerNumber: '224600000020' });

    await updateSessionConfig(sA, 'mode', 'private');
    await updateSessionConfig(sA, 'antivv', 'all');
    await updateSessionConfig(sB, 'mode', 'public');
    await updateSessionConfig(sB, 'antivv', 'off');

    const cfgA = await getSessionSettings(sA);
    const cfgB = await getSessionSettings(sB);
    const mainAfter = await getSettings();

    assert.equal(cfgA.botName, 'BotA');
    assert.equal(cfgA.prefix, '!');
    assert.equal(cfgA.mode, 'private');
    assert.equal(cfgA.antivv, 'all');

    assert.equal(cfgB.botName, 'BotB');
    assert.equal(cfgB.prefix, '#');
    assert.equal(cfgB.mode, 'public');
    assert.equal(cfgB.antivv, 'off');

    // Le bot principal ne doit pas être affecté
    assert.equal(mainAfter.mode, mainBefore.mode);
    assert.equal(mainAfter.antivv, mainBefore.antivv);

    await deleteConnectedSession(sA);
    await deleteConnectedSession(sB);
});

test('multi-session: respecte la limite MAX_CONNECTED_SESSIONS', () => {
    const prevMax = sessionManager.maxSessions;
    sessionManager.maxSessions = 1;
    sessionManager.instances.set('FAKE_SUB_1', { isMain: false, socket: {} });

    const check = sessionManager.canStartNewSession('FAKE_SUB_2');
    assert.equal(check.ok, false);
    assert.ok(check.reason.includes('1/1'));

    sessionManager.instances.delete('FAKE_SUB_1');
    sessionManager.maxSessions = prevMax;
});

test('registry: mybot, connectsession, autodownload chargés sans conflit', async () => {
    await loadPlugins();
    assert.equal(conflicts.length, 0, `Conflits: ${JSON.stringify(conflicts)}`);
    assert.ok(resolveCommand('mybot'));
    assert.ok(resolveCommand('connectsession'));
    assert.ok(resolveCommand('disconnectsession'));
    assert.ok(resolveCommand('autodownload'));
    assert.ok(resolveCommand('fb'));
    assert.ok(resolveCommand('vv'));
    assert.ok(resolveCommand('antivv'));
});
