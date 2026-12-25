import { DataTypes } from 'sequelize';
import sequelize from './db.js';
import { markTableReady } from './ready.js';

// Table to store commands that are allowed in private mode
const PublicCmd = sequelize.define('PublicCmd', {
  cmdName: {
    type: DataTypes.STRING,
    primaryKey: true,
    allowNull: false,
  },
}, {
  tableName: 'public_cmd',
  timestamps: false,
});

// Cache RAM write-through (O(1), 0 requête DB par commande)
let _publicCmdSet = null;
let _publicCmdLoadedAt = 0;
const PUBLIC_CACHE_TTL_MS = 60 * 1000;

export function invalidatePublicCmdCache() {
  _publicCmdSet = null;
  _publicCmdLoadedAt = 0;
}

async function ensureLoaded() {
  const now = Date.now();
  if (_publicCmdSet && (now - _publicCmdLoadedAt < PUBLIC_CACHE_TTL_MS)) {
    return _publicCmdSet;
  }
  const rows = await PublicCmd.findAll({ attributes: ['cmdName'], raw: true });
  _publicCmdSet = new Set(rows.map(r => String(r.cmdName).toLowerCase()));
  _publicCmdLoadedAt = now;
  return _publicCmdSet;
}

(async () => {
  await PublicCmd.sync();
  console.log("Table 'PublicCmd' synchronisée avec succès.");
  markTableReady('PublicCmd');
})();

/** Add a command to the public list */
async function addPublicCmd(name) {
  const key = name.toLowerCase();
  const res = await PublicCmd.upsert({ cmdName: key });
  if (_publicCmdSet) _publicCmdSet.add(key);
  return res;
}
/** Remove a command from the public list */
async function delPublicCmd(name) {
  const key = name.toLowerCase();
  const res = await PublicCmd.destroy({ where: { cmdName: key } });
  if (_publicCmdSet) _publicCmdSet.delete(key);
  return res;
}
/** Get all public commands */
async function getAllPublicCmds() {
  return await PublicCmd.findAll();
}
/** Check if a command is public (O(1) via cache RAM) */
async function isPublicCommand(name) {
  if (!name) return false;
  const set = await ensureLoaded();
  return set.has(name.toLowerCase());
}

export { PublicCmd, addPublicCmd, delPublicCmd, getAllPublicCmds, isPublicCommand };
