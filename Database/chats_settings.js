import { DataTypes } from 'sequelize';
import sequelize from './db.js';
import { markTableReady } from './ready.js';

const ChatSettings = sequelize.define('ChatSettings', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  autosticker: {
    type: DataTypes.STRING,
    defaultValue: 'non', // 'oui' or 'non'
  },
  autodownload: {
    type: DataTypes.STRING,
    defaultValue: 'non', // 'oui' or 'non'
  },
  dbl_mode: {
    type: DataTypes.STRING,
    defaultValue: 'non', // 'oui' or 'non'
  }
}, {
  tableName: 'chat_settings',
  timestamps: false,
});

const dblModeCache = new Map();

(async () => {
  try {
    await ChatSettings.sync();
    const qi = sequelize.getQueryInterface();
    const desc = await qi.describeTable('chat_settings');
    if (!desc.dbl_mode) {
      await qi.addColumn('chat_settings', 'dbl_mode', {
        type: DataTypes.STRING,
        defaultValue: 'non',
      });
    }
    console.log("Table 'ChatSettings' synchronisée avec succès.");
  } catch (err) {
    console.error("[ChatSettings sync ERR]", err.message);
  } finally {
    markTableReady('ChatSettings');
  }
})();

async function getChatSetting(id, key) {
  let setting = await ChatSettings.findByPk(id);
  if (setting) {
    return setting[key] || 'non';
  }
  return 'non';
}

async function updateChatSetting(id, key, value) {
  let setting = await ChatSettings.findByPk(id);
  let res;
  if (setting) {
    res = await setting.update({ [key]: value });
  } else {
    res = await ChatSettings.create({ id, [key]: value });
  }
  if (key === 'dbl_mode') {
    dblModeCache.set(id, String(value || '').toLowerCase() === 'oui');
  }
  return res;
}

async function isDblGroup(groupJid) {
  if (!groupJid) return false;
  if (dblModeCache.has(groupJid)) {
    return dblModeCache.get(groupJid);
  }
  try {
    const val = await getChatSetting(groupJid, 'dbl_mode');
    const active = String(val || '').toLowerCase() === 'oui';
    dblModeCache.set(groupJid, active);
    return active;
  } catch {
    return false;
  }
}

async function setDblGroup(groupJid, enabled) {
  const val = enabled ? 'oui' : 'non';
  await updateChatSetting(groupJid, 'dbl_mode', val);
  dblModeCache.set(groupJid, Boolean(enabled));
  return Boolean(enabled);
}

export { ChatSettings, getChatSetting, updateChatSetting, isDblGroup, setDblGroup };
