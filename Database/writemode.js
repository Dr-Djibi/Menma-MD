import { DataTypes } from 'sequelize';
import sequelize from './db.js';
import { markTableReady } from './ready.js';

const Writemode = sequelize.define('Writemode', {
    jid: {
        type: DataTypes.STRING,
        primaryKey: true,
    },
    style: {
        type: DataTypes.STRING,
        defaultValue: '9',
    },
    suffix: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    status: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    }
}, {
    tableName: 'writemode',
    timestamps: false,
});

// Cache RAM write-through (évite les requêtes DB répétées pour owner/sudo)
const _wmCache = new Map();
const WM_CACHE_TTL_MS = 60 * 1000;

export function invalidateWritemodeCache(jid = null) {
    if (jid) _wmCache.delete(jid);
    else _wmCache.clear();
}

(async () => {
    await Writemode.sync();
    markTableReady('Writemode');
})();

async function getWritemode(jid) {
    if (!jid) return null;
    const now = Date.now();
    const cached = _wmCache.get(jid);
    if (cached && (now - cached.at < WM_CACHE_TTL_MS)) {
        return cached.value;
    }
    const mode = await Writemode.findByPk(jid);
    _wmCache.set(jid, { value: mode, at: now });
    return mode;
}

async function setWritemode(jid, data) {
    const [mode, created] = await Writemode.findOrCreate({
        where: { jid },
        defaults: data
    });
    if (!created) {
        await mode.update(data);
    }
    _wmCache.set(jid, { value: mode, at: Date.now() });
    return mode;
}

export { Writemode, getWritemode, setWritemode };
