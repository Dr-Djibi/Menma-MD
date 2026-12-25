import { DataTypes } from 'sequelize';
import sequelize from './db.js';
import { markTableReady } from './ready.js';

const Chatbot = sequelize.define('Chatbot', {
    id: {
        type: DataTypes.STRING,
        primaryKey: true,
        defaultValue: '1',
    },
    globalPm: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
    globalGc: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
    enabledChats: {
        type: DataTypes.TEXT, // On stocke une liste JSON [ "jid1", "jid2" ]
        defaultValue: '[]',
    }
}, {
    tableName: 'chatbot',
    timestamps: false,
});

// Cache RAM write-through (évite requête DB + JSON.parse sur chaque message)
let _stateCache = null;
let _enabledSetCache = null;
let _stateLoadedAt = 0;
const CHATBOT_CACHE_TTL_MS = 30 * 1000;

export function invalidateChatbotCache() {
    _stateCache = null;
    _enabledSetCache = null;
    _stateLoadedAt = 0;
}

(async () => {
    try {
        await Chatbot.sync();
        console.log("Table 'Chatbot' synchronisée avec succès.");
    } catch (e) {
        try {
            await Chatbot.sync();
            console.log("Table 'Chatbot' synchronisée (mode simple).");
        } catch (e2) {
            console.log("[CHATBOT DB] Erreur sync :", e2.message);
        }
    }
    markTableReady('Chatbot');
})();

async function getChatbotState() {
    const now = Date.now();
    if (_stateCache && (now - _stateLoadedAt < CHATBOT_CACHE_TTL_MS)) {
        return _stateCache;
    }
    let state = await Chatbot.findByPk('1');
    if (!state) {
        state = await Chatbot.create({ id: '1' });
    }
    _stateCache = state;
    try {
        const parsed = JSON.parse(state.enabledChats || '[]');
        _enabledSetCache = new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
        _enabledSetCache = new Set();
    }
    _stateLoadedAt = now;
    return state;
}

/**
 * Vérification O(1) si le chatbot est actif pour un chat donné.
 */
async function isChatbotEnabledFor(chatJid, isGroup) {
    const state = await getChatbotState();
    if (state.globalGc && isGroup) return true;
    if (state.globalPm && !isGroup) return true;
    return _enabledSetCache ? _enabledSetCache.has(chatJid) : false;
}

async function updateChatbotState(updates) {
    let state = await Chatbot.findByPk('1');
    if (!state) {
        state = await Chatbot.create({ id: '1' });
    }
    const updated = await state.update(updates);
    invalidateChatbotCache();
    return updated;
}

export { Chatbot, getChatbotState, isChatbotEnabledFor, updateChatbotState };
