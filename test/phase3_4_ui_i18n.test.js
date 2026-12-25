import test from 'node:test';
import assert from 'node:assert/strict';
import UI from '../lib/ui/index.js';
import {
    trd,
    setLanguage,
    setChatLanguage,
    getChatLanguage,
    getAvailableLanguages
} from '../lib/i18n.js';
import { loadPlugins, commands, conflicts, resolveCommand } from '../lib/core/registry.js';

test('UI: génère cartes, sections, listes, statuts et menus de façon uniforme', () => {
    const kv = UI.kvCard('MENMA', [['Statut', 'OK'], ['Mode', 'public']]);
    assert.ok(kv.includes('Statut'));
    assert.ok(kv.includes('public'));

    const lst = UI.list('Outils', ['Ping', 'Menu']);
    assert.ok(lst.includes('*1.* Ping'));
    assert.ok(lst.includes('*2.* Menu'));

    const board = UI.statusBoard('Sécurité', [
        { label: 'AntiLink', active: true },
        { label: 'AntiSpam', active: false }
    ]);
    assert.ok(board.includes('ON 🟢'));
    assert.ok(board.includes('OFF 🔴'));

    const m = UI.menu('MENU', { core: ['ping', 'menu'], status: ['sendstatus'] }, { prefix: '.' });
    assert.ok(m.includes('CORE'));
    assert.ok(m.includes('.ping'));
    assert.ok(m.includes('.sendstatus'));
    assert.ok(UI.success('Fait').includes('✅'));
    assert.ok(UI.error('Raté').includes('❌'));
});

test('i18n: langues disponibles, langue par chat et fallback automatique vers fr', () => {
    const langs = getAvailableLanguages();
    assert.ok(langs.includes('fr'));
    assert.ok(langs.includes('en'));

    const chat = '120363999999@g.us';
    setLanguage('fr');
    setChatLanguage(chat, 'en');
    assert.equal(getChatLanguage(chat), 'en');
    assert.equal(getChatLanguage('other@g.us'), 'fr');

    // Une clé inexistante doit retourner la clé brute sans crash
    assert.equal(trd('cle.inexistante.test', {}, chat), 'cle.inexistante.test');
    // Une clé française existante doit être résolue proprement
    assert.ok(trd('misc.owner', {}, 'fr').length > 0);
    assert.ok(trd('misc.owner', {}, chat).length > 0);
});

test('registry: charge toutes les commandes restaurées avec 0 conflit inter-commandes', async () => {
    await loadPlugins();
    assert.ok(commands.length >= 320 && commands.length <= 360, `Attendu 320-360, reçu ${commands.length}`);
    assert.equal(conflicts.length, 0, `Conflits restants: ${JSON.stringify(conflicts)}`);
    // Core & Session
    assert.ok(resolveCommand('ping'));
    assert.ok(resolveCommand('m')?.name === 'menu' || resolveCommand('menu'));
    assert.ok(resolveCommand('dev'));
    assert.ok(resolveCommand('support'));
    assert.ok(resolveCommand('connectsession'));
    assert.ok(resolveCommand('disconnectsession'));
    assert.ok(resolveCommand('mybot'));
    // View Once (catégorie dédiée viewonce)
    assert.equal(resolveCommand('vv')?.classe, 'viewonce');
    assert.equal(resolveCommand('vv2')?.classe, 'viewonce');
    assert.equal(resolveCommand('antivv')?.classe, 'viewonce');
    // Commandes individuelles restaurées (Logo, FX Audio, NSFW, Réactions)
    assert.ok(resolveCommand('neon'));
    assert.ok(resolveCommand('glitch'));
    assert.ok(resolveCommand('logolist'));
    assert.ok(resolveCommand('bassboost'));
    assert.ok(resolveCommand('nightcore'));
    assert.ok(resolveCommand('robot'));
    assert.ok(resolveCommand('fxlist'));
    assert.ok(resolveCommand('waifu'));
    assert.ok(resolveCommand('hentai'));
    assert.ok(resolveCommand('neko'));
    assert.ok(resolveCommand('nsfw'));
    assert.ok(resolveCommand('calin'));
    assert.ok(resolveCommand('reactfx'));
    // Outils regroupés
    assert.ok(resolveCommand('hash'));
    assert.ok(resolveCommand('encode'));
    assert.ok(resolveCommand('conv'));
    assert.ok(resolveCommand('calcx'));
    assert.ok(resolveCommand('text'));
    assert.ok(resolveCommand('gen'));
    // Catégories traduites (plus de 'categories.core' brut)
    assert.equal(trd('categories.core', {}, 'fr'), 'Essentiel');
    assert.equal(trd('categories.viewonce', {}, 'fr'), 'Vue Unique');
    assert.equal(trd('categories.core', {}, 'en'), 'Core');
    assert.equal(trd('categories.viewonce', {}, 'en'), 'View Once');
    assert.equal(resolveCommand('ovl'), null);
});
