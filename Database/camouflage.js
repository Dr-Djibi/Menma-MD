/**
 * @file camouflage.js
 * @description Modèle Sequelize pour les alias camouflés avec cache RAM write-through (O(1)).
 * Permet de masquer une commande réelle derrière un mot-clé secret
 * qui s'exécute SANS préfixe.
 */

import { DataTypes } from 'sequelize';
import sequelize from './db.js';
import { markTableReady } from './ready.js';

const Camouflage = sequelize.define('Camouflage', {
    /** Le mot-clé secret (ex: "météo") — tapé tel quel, sans préfixe */
    alias: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false,
    },
    /** Le nom réel de la commande à exécuter (ex: "weather") */
    realCommand: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    /** JID du groupe où ce camouflage est actif. NULL = global (tous les chats) */
    groupJid: {
        type: DataTypes.STRING,
        defaultValue: null,
    }
}, {
    tableName: 'camouflage',
    timestamps: false,
});

// Cache RAM write-through : évite 2-4 requêtes DB sur chaque message ordinaire
let _cacheGlobal = null;
let _cacheByGroup = null;
let _cacheLoadedAt = 0;
const CAMO_CACHE_TTL_MS = 60 * 1000;

export function invalidateCamouflageCache() {
    _cacheGlobal = null;
    _cacheByGroup = null;
    _cacheLoadedAt = 0;
}

async function ensureLoaded() {
    const now = Date.now();
    if (_cacheGlobal && _cacheByGroup && (now - _cacheLoadedAt < CAMO_CACHE_TTL_MS)) {
        return;
    }
    const rows = await Camouflage.findAll({ raw: true });
    _cacheGlobal = new Map();
    _cacheByGroup = new Map();
    for (const row of rows) {
        const key = String(row.alias || '').toLowerCase();
        const cmd = String(row.realCommand || '').toLowerCase();
        if (!key || !cmd) continue;
        if (row.groupJid) {
            if (!_cacheByGroup.has(row.groupJid)) _cacheByGroup.set(row.groupJid, new Map());
            _cacheByGroup.get(row.groupJid).set(key, cmd);
        } else {
            _cacheGlobal.set(key, cmd);
        }
    }
    _cacheLoadedAt = now;
}

(async () => {
    await Camouflage.sync();
    console.log("Table 'Camouflage' synchronisée avec succès.");
    markTableReady('Camouflage');
})();

async function addCamouflage(alias, realCmd, groupJid = null) {
    const a = alias.toLowerCase();
    const r = realCmd.toLowerCase();
    const res = await Camouflage.upsert({ alias: a, realCommand: r, groupJid });
    invalidateCamouflageCache();
    return res;
}

async function delCamouflage(alias) {
    const res = await Camouflage.destroy({ where: { alias: alias.toLowerCase() } });
    invalidateCamouflageCache();
    return res;
}

async function getCamouflageCmd(alias, groupJid = null) {
    if (!alias) return null;
    await ensureLoaded();
    // Chemin rapide si aucun camouflage n'existe en DB
    if (_cacheGlobal.size === 0 && _cacheByGroup.size === 0) return null;

    const lower = alias.toLowerCase();
    if (groupJid && _cacheByGroup.has(groupJid)) {
        const specific = _cacheByGroup.get(groupJid).get(lower);
        if (specific) return specific;
    }
    return _cacheGlobal.get(lower) || null;
}

async function getAllCamouflage() {
    return await Camouflage.findAll();
}

export { Camouflage, addCamouflage, delCamouflage, getCamouflageCmd, getAllCamouflage };
