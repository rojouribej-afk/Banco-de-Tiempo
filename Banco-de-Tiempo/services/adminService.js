import {
  actualizarUsuarioAdmin,
  alternarEstadoCategoria,
  insertarCategoria,
  listarCategoriasAdmin,
  listarIntercambiosAdmin,
  listarReportesAdmin,
  listarUsuariosAdmin,
  obtenerIndicadoresPanel,
  resolverIntercambioAdmin,
} from '../repositories/adminRepository';
import { buscarUsuarioPorId } from '../repositories/authRepository';
import { getCurrentUser } from '../database/session';

export const obtenerMetricasAdmin = async () => {
  return await obtenerIndicadoresPanel();
};

export const consultarUsuariosAdmin = async (busqueda = '', filtro = 'Todos') => {
  return await listarUsuariosAdmin({ busqueda, filtro });
};

export const obtenerUsuarioDetalleAdmin = async (idUsuario) => {
  return await buscarUsuarioPorId(Number(idUsuario));
};

export const guardarCambiosUsuarioAdmin = async ({ idUsuario, nombre, contrasena, estado, idRol }) => {
  if (!nombre || nombre.trim().length < 2) {
    return { ok: false, error: 'El nombre es obligatorio.' };
  }
  await actualizarUsuarioAdmin({
    idUsuario: Number(idUsuario),
    nombre: nombre.trim(),
    contrasena,
    estado: Number(estado),
    idRol: Number(idRol),
  });
  return { ok: true };
};

export const obtenerReportes = async () => {
  return await listarReportesAdmin();
};

export const obtenerCategoriasAdmin = async () => {
  return await listarCategoriasAdmin();
};

export const crearCategoriaAdmin = async (nombre, tipo = 'Técnica') => {
  if (!nombre || nombre.trim().length < 2) {
    return { ok: false, error: 'El nombre de la categoría es obligatorio.' };
  }
  try {
    await insertarCategoria(nombre.trim(), tipo);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: 'Ya existe una categoría con ese nombre.' };
  }
};

export const cambiarEstadoCategoriaAdmin = async (idCategoria, estadoActual) => {
  await alternarEstadoCategoria(Number(idCategoria), Number(estadoActual));
  return { ok: true };
};

export const obtenerIntercambiosAdmin = async (filtro = 'En revisión') => {
  return await listarIntercambiosAdmin(filtro);
};

export const resolverDisputaAdmin = async (idIntercambio, accion) => {
  const admin = getCurrentUser();
  const idAdmin = admin ? admin.id_usuario : 1;
  try {
    await resolverIntercambioAdmin({
      idIntercambio: Number(idIntercambio),
      accion,
      idAdmin,
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};
