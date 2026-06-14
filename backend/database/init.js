const { getDb } = require('../config/db');
const fs   = require('fs');
const path = require('path');

const initDb = () => {
  const db         = getDb();
  const schemaPath = path.join(__dirname, 'schema.sql');

  if (!fs.existsSync(schemaPath)) {
    throw new Error(`schema.sql no encontrado en: ${schemaPath}`);
  }

  const schema = fs.readFileSync(schemaPath, 'utf-8');

  // exec() de better-sqlite3 ejecuta múltiples statements separados por ;
  db.exec(schema);
  console.log('📦 Esquema EMI aplicado correctamente (tablas + seed).');
};

module.exports = { initDb };
