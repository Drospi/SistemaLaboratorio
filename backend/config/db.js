// node:sqlite — módulo nativo de Node.js v22+
// Sin dependencias externas, sin compilación
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs   = require('fs');
require('dotenv').config();

const dbPath = path.resolve(__dirname, '..', process.env.DB_PATH || './database/emi_lab.db');

const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

let db = null;

const getDb = () => {
  if (db) return db;

  db = new DatabaseSync(dbPath);

  db.exec('PRAGMA journal_mode = WAL');
  db.exec('PRAGMA foreign_keys = ON');
  db.exec('PRAGMA synchronous = NORMAL');

  console.log(`✅ SQLite (node:sqlite) conectado: ${dbPath}`);
  return db;
};

process.on('SIGINT',  () => { db?.close(); console.log('🔌 SQLite cerrado.'); process.exit(0); });
process.on('SIGTERM', () => { db?.close(); process.exit(0); });

module.exports = { getDb };
