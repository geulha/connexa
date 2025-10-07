const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, '../database/connexa.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error('DB connect error', err);
  else console.log('Connected to SQLite at', dbPath);
});
module.exports = db;
