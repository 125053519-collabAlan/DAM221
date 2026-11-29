import * as SQLite from 'expo-sqlite';

let dbPromise = null;

export const getDb = () => {
  if (!dbPromise) {
    dbPromise = inicializarBD();
  }
  return dbPromise;
};

const inicializarBD = async () => {
  const db = await SQLite.openDatabaseAsync('usuarios.db');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      edad INTEGER NOT NULL
    );
  `);
  return db;
};