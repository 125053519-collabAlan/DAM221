import * as repo from '../repositories/usuariosRepository';

export const validarUsuario = (nombre, edad) => {
  const nombreTexto = String(nombre ?? '').trim();
  const edadTexto = String(edad ?? '').trim();

  if (!nombreTexto || !edadTexto) {
    return 'Todos los campos son obligatorios.';
  }
  if (!/^\d+$/.test(edadTexto)) {
    return 'La edad debe ser un número entero.';
  }
  const edadNumero = Number(edadTexto);
  if (edadNumero < 1 || edadNumero > 120) {
    return 'La edad debe estar entre 1 y 120.';
  }
  return null;
};

export const obtenerUsuarios = async () => {
  return await repo.obtenerTodos();
};

export const agregarUsuario = async (nombre, edad) => {
  const error = validarUsuario(nombre, edad);
  if (error) {
    throw new Error(error);
  }
  return await repo.insertar(String(nombre).trim(), Number(String(edad).trim()));
};

export const actualizarUsuario = async (id, nombre, edad) => {
  const error = validarUsuario(nombre, edad);
  if (error) {
    throw new Error(error);
  }
  const cambios = await repo.actualizar(
    Number(id),
    String(nombre).trim(),
    Number(String(edad).trim())
  );
  if (cambios === 0) {
    throw new Error('El usuario ya no existe.');
  }
};

export const eliminarUsuario = async (id) => {
  await repo.eliminar(Number(id));
};