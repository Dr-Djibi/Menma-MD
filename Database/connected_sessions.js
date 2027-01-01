import { DataTypes } from 'sequelize';
import sequelize from './db.js';
import { markTableReady } from './ready.js';

/**
 * @file connected_sessions.js
 * @description Modèle multi-tenant pour les sessions secondaires isolées.
 * Chaque session dispose de sa propre configuration ET de ses propres settings
 * (`settingsJson`) sans jamais toucher à la table `settings` du bot principal.
 */

const ConnectedSession = sequelize.define('ConnectedSession', {
    sessionId: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false,
    },
    connectedBy: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    prefix: {
        type: DataTypes.STRING,
        defaultValue: '.',
    },
    botName: {
        type: DataTypes.STRING,
        defaultValue: 'Menma-MD',
    },
    ownerName: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    ownerNumber: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    stickerPackname: {
        type: DataTypes.STRING,
        defaultValue: 'Menma-MD',
    },
    stickerAuthor: {
        type: DataTypes.STRING,
        defaultValue: 'Dr-Djibi',
    },
    mode: {
        type: DataTypes.STRING,
        defaultValue: 'public',
    },
    lang: {
        type: DataTypes.STRING,
        defaultValue: 'fr',
    },
    settingsJson: {
        type: DataTypes.TEXT,
        defaultValue: '{}',
    },
    active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    },
}, {
    tableName: 'connected_sessions',
    timestamps: true,
});

// Cache RAM par sessionId pour accès O(1) sans requête DB à chaque message
const _sessionSettingsCache = new Map();

function buildDefaultSettings(row) {
    let extra = {};
    try {
        extra = JSON.parse(row?.settingsJson || '{}') || {};
    } catch {
        extra = {};
    }
    return {
        mode: row?.mode || 'public',
        prefix: row?.prefix || '.',
        botName: row?.botName || 'Menma-MD',
        ownerName: row?.ownerName || '',
        ownerNumber: row?.ownerNumber || '',
        lang: row?.lang || 'fr',
        stickerPackname: row?.stickerPackname || 'Menma-MD',
        stickerAuthor: row?.stickerAuthor || 'Dr-Djibi',
        anticall: extra.anticall || 'non',
        antiprive: extra.antiprive || 'non',
        autoreact: extra.autoreact || 'off',
        antivv: extra.antivv || 'off',
        customFooter: extra.customFooter || '',
        mentionResponse: extra.mentionResponse || '',
        mentionStatus: extra.mentionStatus || 'off',
        afkResponse: extra.afkResponse || '',
        afkStatus: extra.afkStatus || 'off',
        permStatus: extra.permStatus || '',
        autoStatusConfig: extra.autoStatusConfig || '',
        ...extra,
        // Garantir que les colonnes principales restent synchronisées
        mode: extra.mode || row?.mode || 'public',
    };
}

let _isReady = false;
async function ensureReady() {
    while (!_isReady) {
        await new Promise(r => setTimeout(r, 50));
    }
}

(async () => {
    try {
        await ConnectedSession.sync();
        const qi = sequelize.getQueryInterface();
        const desc = await qi.describeTable('connected_sessions').catch(() => ({}));
        if (!desc.settingsJson) {
            await qi.addColumn('connected_sessions', 'settingsJson', {
                type: DataTypes.TEXT,
                allowNull: true,
                defaultValue: '{}',
            }).catch(() => {});
        }
        console.log("Table 'ConnectedSession' synchronisée avec succès.");
    } catch (e) {
        console.error("[CONNECTED_SESSION SYNC ERR]", e.message);
    } finally {
        _isReady = true;
        markTableReady('ConnectedSession');
    }
})();

const COLUMN_KEYS = new Set([
    'prefix', 'botName', 'ownerName', 'ownerNumber',
    'stickerPackname', 'stickerAuthor', 'mode', 'lang', 'active'
]);

async function connectSession(sessionId, connectedBy, overrides = {}) {
    await ensureReady();
    const defaults = {
        connectedBy,
        active: true,
        ...(overrides.ownerNumber ? { ownerNumber: String(overrides.ownerNumber).replace(/\D/g, '') } : {}),
        ...(overrides.ownerName ? { ownerName: overrides.ownerName } : {}),
        ...(overrides.botName ? { botName: overrides.botName } : {}),
        ...(overrides.prefix ? { prefix: overrides.prefix } : {}),
        ...(overrides.mode ? { mode: overrides.mode } : {}),
        ...(overrides.lang ? { lang: overrides.lang } : {}),
    };
    let session = await ConnectedSession.findByPk(sessionId);
    let created = false;
    if (!session) {
        session = await ConnectedSession.create({ sessionId, ...defaults });
        created = true;
    } else {
        await session.update({ ...defaults });
    }
    _sessionSettingsCache.delete(sessionId);
    return { session, created };
}

async function disconnectSession(sessionId) {
    await ensureReady();
    const session = await ConnectedSession.findByPk(sessionId);
    if (!session) return null;
    await session.update({ active: false });
    _sessionSettingsCache.delete(sessionId);
    return session;
}

async function deleteConnectedSession(sessionId) {
    await ensureReady();
    _sessionSettingsCache.delete(sessionId);
    return await ConnectedSession.destroy({ where: { sessionId } });
}

async function getConnectedSession(sessionId) {
    await ensureReady();
    return await ConnectedSession.findByPk(sessionId);
}

async function getAllConnectedSessions() {
    await ensureReady();
    return await ConnectedSession.findAll({ where: { active: true } });
}

async function countActiveSessions() {
    await ensureReady();
    return await ConnectedSession.count({ where: { active: true } });
}

async function updateSessionConfig(sessionId, key, value) {
    await ensureReady();
    const session = await ConnectedSession.findByPk(sessionId);
    if (!session) return null;

    if (COLUMN_KEYS.has(key)) {
        await session.update({ [key]: value });
    }

    let extra = {};
    try {
        extra = JSON.parse(session.settingsJson || '{}') || {};
    } catch {
        extra = {};
    }
    extra[key] = value;
    await session.update({ settingsJson: JSON.stringify(extra) });
    const merged = buildDefaultSettings(session);
    _sessionSettingsCache.set(sessionId, merged);
    return session;
}

async function getSessionConfig(sessionId) {
    await ensureReady();
    const session = await ConnectedSession.findByPk(sessionId);
    return session ? session.toJSON() : null;
}

async function getSessionSettings(sessionId) {
    if (_sessionSettingsCache.has(sessionId)) {
        return _sessionSettingsCache.get(sessionId);
    }
    await ensureReady();
    const session = await ConnectedSession.findByPk(sessionId);
    const merged = buildDefaultSettings(session);
    _sessionSettingsCache.set(sessionId, merged);
    return merged;
}

export {
    ConnectedSession,
    connectSession,
    disconnectSession,
    deleteConnectedSession,
    getConnectedSession,
    getAllConnectedSessions,
    countActiveSessions,
    updateSessionConfig,
    getSessionConfig,
    getSessionSettings,
    updateSessionConfig as updateSessionSetting,
};
