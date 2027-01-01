import { DataTypes } from 'sequelize';
import sequelize from './db.js';
import { markTableReady } from './ready.js';

const Antigroupstatus = sequelize.define('Antigroupstatus', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  mode: {
    type: DataTypes.STRING,
    defaultValue: 'non',
  },
  type: {
    type: DataTypes.ENUM('supp', 'kick', 'warn'),
    defaultValue: 'supp',
  },
}, {
  tableName: 'antigroupstatus',
  timestamps: false,
});

(async () => {
  await Antigroupstatus.sync();
  console.log("Table 'Antigroupstatus' synchronisée avec succès.");
  markTableReady('Antigroupstatus');
})();

async function agsAddOrUpdateJid(id, mode) {
  let record = await Antigroupstatus.findByPk(id);
  if (record) {
    return await record.update({ mode });
  }
  return await Antigroupstatus.create({ id, mode });
}

async function agsUpdateAction(id, type) {
  let record = await Antigroupstatus.findByPk(id);
  if (record) {
    return await record.update({ type });
  }
  return await Antigroupstatus.create({ id, type });
}

async function agsVerifStatutJid(id) {
  const record = await Antigroupstatus.findByPk(id);
  return record ? record.mode : 'non';
}

async function agsRecupActionJid(id) {
  const record = await Antigroupstatus.findByPk(id);
  return record ? record.type : 'supp';
}

export {
  Antigroupstatus,
  agsAddOrUpdateJid,
  agsUpdateAction,
  agsVerifStatutJid,
  agsRecupActionJid
};
