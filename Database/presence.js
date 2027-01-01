import { DataTypes } from 'sequelize';
import sequelize from './db.js';
import config from '../config.js';
import { markTableReady } from './ready.js';

const PRESENCE_ALIASES = {
  enligne: 'enligne',
  enline: 'enligne',
  online: 'enligne',
  available: 'enligne',
  ecrit: 'ecrit',
  typing: 'ecrit',
  composing: 'ecrit',
  enregistre: 'enregistre',
  audio: 'enregistre',
  recording: 'enregistre',
  non: 'non',
  rien: 'non',
  off: 'non',
  disable: 'non',
};

function normalizePresenceType(value) {
  const key = String(value || '').trim().toLowerCase();
  return PRESENCE_ALIASES[key] || null;
}

const Presence = sequelize.define('Presence', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  type: {
    type: DataTypes.ENUM('ecrit', 'enligne', 'enregistre', 'non'),
    defaultValue: 'non',
  },
}, {
  tableName: 'Presence',
  timestamps: false,
});

(async () => {
  await Presence.sync();
  console.log("Table 'Presence' synchronisée avec succès.");
  markTableReady('Presence');
})();

async function addOrUpdatePresence(id, type) {
  const normalized = normalizePresenceType(type) || 'non';
  let presence = await Presence.findByPk(id);
  if (presence) {
    return await presence.update({ type: normalized });
  } else {
    return await Presence.create({ id, type: normalized });
  }
}

async function presenceUpdateActionJid(id, type) {
  return await addOrUpdatePresence(id, type);
}

async function preseceRecupAction(id) {
  let presence = await Presence.findByPk(id);
  if (presence) {
    return normalizePresenceType(presence.type) || 'non';
  } else {
    return 'non';
  }
}

export { Presence, normalizePresenceType, addOrUpdatePresence, presenceUpdateActionJid, preseceRecupAction };
