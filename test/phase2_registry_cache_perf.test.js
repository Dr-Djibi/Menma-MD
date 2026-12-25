import test from 'node:test';
import assert from 'node:assert/strict';
import {
    clearRegistry,
    registerCommand,
    resolveCommand,
    conflicts,
    commands
} from '../lib/core/registry.js';
import { Sudo, addSudoNumber, delSudoNumber, getAllSudoNumbers } from '../Database/sudo.js';
import { PublicCmd, addPublicCmd, delPublicCmd, isPublicCommand } from '../Database/public_cmd.js';
import { Camouflage, addCamouflage, delCamouflage, getCamouflageCmd } from '../Database/camouflage.js';
import { Chatbot, updateChatbotState, isChatbotEnabledFor } from '../Database/chatbot_db.js';
import { Writemode, setWritemode, getWritemode } from '../Database/writemode.js';

test('registry: résolution O(1) par nom/alias et détection des conflits', () => {
    clearRegistry();

    const fn1 = () => 'one';
    const fn2 = () => 'two';
    registerCommand({ name: 'Ping', alias: ['p', 'speed'], classe: 'core' }, fn1);
    registerCommand({ name: 'pong', alias: ['p', 'ping'], classe: 'core' }, fn2);

    assert.equal(commands.length, 2);
    assert.equal(resolveCommand('ping')?.fonction, fn1);
    assert.equal(resolveCommand('PING')?.fonction, fn1);
    assert.equal(resolveCommand('speed')?.fonction, fn1);
    assert.equal(resolveCommand('p')?.fonction, fn1);
    assert.equal(resolveCommand('pong')?.fonction, fn2);
    assert.equal(resolveCommand('inexistant'), null);

    // Conflit détecté sur 'p' et 'ping'
    assert.ok(conflicts.length >= 2);
    clearRegistry();
});

test('db write-through cache: sudo, public_cmd, camouflage, chatbot, writemode', async () => {
    await Promise.all([
        Sudo.sync(),
        PublicCmd.sync(),
        Camouflage.sync(),
        Chatbot.sync(),
        Writemode.sync()
    ]);

    // Sudo
    await addSudoNumber('224999000111');
    assert.ok((await getAllSudoNumbers()).includes('224999000111'));
    await delSudoNumber('224999000111');
    assert.ok(!(await getAllSudoNumbers()).includes('224999000111'));

    // PublicCmd
    await addPublicCmd('test_pub_cmd');
    assert.equal(await isPublicCommand('TEST_PUB_CMD'), true);
    await delPublicCmd('test_pub_cmd');
    assert.equal(await isPublicCommand('test_pub_cmd'), false);

    // Camouflage
    await addCamouflage('__sec_alias__', 'ping', null);
    assert.equal(await getCamouflageCmd('__SEC_ALIAS__', '123@g.us'), 'ping');
    await delCamouflage('__sec_alias__');
    assert.equal(await getCamouflageCmd('__sec_alias__', '123@g.us'), null);

    // Chatbot
    const testChat = 'test_chat_999@g.us';
    await updateChatbotState({ globalGc: false, globalPm: false, enabledChats: JSON.stringify([testChat]) });
    assert.equal(await isChatbotEnabledFor(testChat, true), true);
    assert.equal(await isChatbotEnabledFor('other@g.us', true), false);
    await updateChatbotState({ globalGc: false, globalPm: false, enabledChats: '[]' });
    assert.equal(await isChatbotEnabledFor(testChat, true), false);

    // Writemode
    const wmJid = 'test_wm_999@s.whatsapp.net';
    await setWritemode(wmJid, { style: '5', suffix: '!', status: true });
    const wm = await getWritemode(wmJid);
    assert.equal(wm?.status, true);
    assert.equal(wm?.style, '5');
    await setWritemode(wmJid, { style: '5', suffix: '', status: false });
    assert.equal((await getWritemode(wmJid))?.status, false);
});
