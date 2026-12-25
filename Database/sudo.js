import { DataTypes } from 'sequelize';
import sequelize from './db.js';
import { markTableReady } from './ready.js';

const Sudo = sequelize.define('Sudo', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
}, {
  tableName: 'Sudo',
  timestamps: false,
});

// Cache RAM write-through (O(1), 0 requête DB par message)
let _sudoCache = null;
let _sudoLoadedAt = 0;
const SUDO_CACHE_TTL_MS = 60 * 1000;

export function invalidateSudoCache() {
  _sudoCache = null;
  _sudoLoadedAt = 0;
}

(async () => {
  await Sudo.sync();
  console.log("Table 'Sudo' synchronisée avec succès.");
  markTableReady('Sudo');
})();

async function addSudoNumber(id) {
  const [sudo] = await Sudo.findOrCreate({ where: { id } });
  if (_sudoCache) _sudoCache.add(id);
  return sudo;
}

async function delSudoNumber(id) {
  const count = await Sudo.destroy({ where: { id } });
  if (_sudoCache) _sudoCache.delete(id);
  return count;
}

async function getAllSudoNumbers() {
  const now = Date.now();
  if (_sudoCache && (now - _sudoLoadedAt < SUDO_CACHE_TTL_MS)) {
    return [..._sudoCache];
  }
  const sudos = await Sudo.findAll({ attributes: ['id'], raw: true });
  _sudoCache = new Set(sudos.map(s => s.id));
  _sudoLoadedAt = now;
  return [..._sudoCache];
}

export { Sudo, addSudoNumber, delSudoNumber, getAllSudoNumbers };
