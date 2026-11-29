import { getDb } from '../database/database';

export const obtenerTodos = async () => {
  const db = await getDb();
  return await db.getAllAsync('SELECT * FROM usuarios ORDER BY id DESC');
};

export const obtenerPorId = async (id) => {
  const db = await getDb();
  return await db.getFirstAsync('SELECT * FROM usuarios WHERE id = ?', [id]);
};

export const insertar = async (nombre, edad) => {
  const db = await getDb();
  const resultado = await db.runAsync(
    'INSERT INTO usuarios (nombre, edad) VALUES (?, ?)',
    [nombre, edad]
  );
  return resultado.lastInsertRowId;
};

export const actualizar = async (id, nombre, edad) => {
  const db = await getDb();
  const resultado = await db.runAsync(
    'UPDATE usuarios SET nombre = ?, edad = ? WHERE id = ?',
    [nombre, edad, id]
  );
  return resultado.changes;
};

export const eliminar = async (id) => {
  const db = await getDb();
  const resultado = await db.runAsync('DELETE FROM usuarios WHERE id = ?', [id]);
  return resultado.changes;
};