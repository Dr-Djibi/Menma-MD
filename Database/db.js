import { Sequelize } from 'sequelize';
import config from '../config.js';
import sqlite3Lib from 'sqlite3';
import fs from 'fs';
import path from 'path';

const isTestEnv = process.env.NODE_ENV === 'test';
const db = isTestEnv ? '' : config.DATABASE_URL;
let sequelize;

if (isTestEnv) {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false
  });
} else if (!db) {
  const dataDir = './data';
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
  const dbPath = path.join(dataDir, 'database.db');
  
  // Auto-guérison : Vérification proactive de la corruption au démarrage
  if (fs.existsSync(dbPath)) {
    try {
      const sqlite3 = sqlite3Lib.default || sqlite3Lib;
      await new Promise((resolve, reject) => {
        const testDb = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE, (err) => {
          if (err) return reject(err);
          testDb.get("PRAGMA integrity_check;", (err, row) => {
            testDb.close();
            if (err) return reject(err);
            if (row && row.integrity_check === 'ok') {
              resolve();
            } else {
              reject(new Error("Integrity check failed: " + JSON.stringify(row)));
            }
          });
        });
      });
    } catch (error) {
      const msg = String(error?.message || '');
      const isTrulyCorrupt =
        msg.includes('Integrity check failed') ||
        msg.includes('SQLITE_CORRUPT') ||
        msg.includes('SQLITE_NOTADB') ||
        msg.includes('file is not a database');
      if (isTrulyCorrupt) {
        console.error(`[DB-AUTH] ⚠️ Base de données corrompue détectée (${msg}) !`);
        console.log("[DB-AUTH] 🔄 Suppression et reconstruction automatique en cours...");
        try {
          fs.unlinkSync(dbPath);
          if (fs.existsSync(dbPath + '-wal')) fs.unlinkSync(dbPath + '-wal');
          if (fs.existsSync(dbPath + '-shm')) fs.unlinkSync(dbPath + '-shm');
        } catch (err) {
          console.error("[DB-AUTH] ❌ Impossible de supprimer le fichier de base corrompu :", err.message);
        }
      } else {
        console.warn(`[DB-AUTH] ⚠️ Vérification d'intégrité ignorée (base occupée/temporaire) : ${msg}`);
      }
    }
  }

  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: false,
    dialectOptions: {
      timeout: 30000, // Attendre jusqu'à 30s avant de lancer SQLITE_BUSY
    },
    pool: {
      max: 1,
      min: 1,
      acquire: 30000,
      idle: 10000
    }
  });

  // Activer le mode WAL, busy_timeout et sécuriser SQLite contre les corruptions de disque
  sequelize.addHook('afterConnect', (connection) => {
    connection.run('PRAGMA journal_mode=WAL;');
    connection.run('PRAGMA busy_timeout=30000;');
    connection.run('PRAGMA synchronous=FULL;'); // Plus robuste contre les corruptions en cas d'arrêt brutal (kill -9, crash panel)
  });

} else {
  sequelize = new Sequelize(db, {
    dialect: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  });
}

export default sequelize;
