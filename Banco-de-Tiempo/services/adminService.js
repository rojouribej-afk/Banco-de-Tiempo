import {
  actualizarUsuarioAdmin,
  alternarEstadoCategoria,
  existeHabilidadEnCategoria,
  insertarCategoria,
  insertarHabilidad,
  listarCategoriasAdmin,
  listarHabilidadesAdmin,
  listarIntercambiosAdmin,
  listarReportesAdmin,
  listarUsuariosAdmin,
  obtenerIndicadoresPanel,
  resolverIntercambioAdmin,
} from '../repositories/adminRepository';
import { buscarUsuarioPorId } from '../repositories/authRepository';
import { hashPassword } from '../database/security';
import { requireAdminUser } from '../database/session';

export const obtenerMetricasAdmin = async () => {
  requireAdminUser();
  return await obtenerIndicadoresPanel();
};

export const consultarUsuariosAdmin = async (busqueda = '', filtro = 'Todos') => {
  requireAdminUser();
  return await listarUsuariosAdmin({ busqueda, filtro });
};

export const obtenerUsuarioDetalleAdmin = async (idUsuario) => {
  requireAdminUser();
  return await buscarUsuarioPorId(Number(idUsuario));
};

export const guardarCambiosUsuarioAdmin = async ({ idUsuario, nombre, contrasena, estado, idRol }) => {
  const admin = requireAdminUser();
  const targetId = Number(idUsuario);

  if (!nombre || nombre.trim().length < 2) {
    return { ok: false, error: 'El nombre es obligatorio (mínimo 2 caracteres).' };
  }
  if (targetId === admin.id_usuario && (Number(estado) === 0 || Number(idRol) !== 2)) {
    return { ok: false, error: 'No puedes desactivar ni quitar el rol a tu propia cuenta de administrador.' };
  }

  let passwordHash = '';
  if (contrasena && contrasena.trim() !== '') {
    if (contrasena.length < 8) {
      return { ok: false, error: 'La contraseña debe tener mínimo 8 caracteres (RN-002).' };
    }
    passwordHash = await hashPassword(contrasena);
  }

  await actualizarUsuarioAdmin({
    idUsuario: targetId,
    nombre: nombre.trim(),
    contrasena: passwordHash,
    estado: Number(estado),
    idRol: Number(idRol),
  });
  return { ok: true };
};

export const obtenerReportes = async (filtroEstado = 'Todos') => {
  requireAdminUser();
  return await listarReportesAdmin(filtroEstado);
};

export const obtenerCategoriasAdmin = async () => {
  requireAdminUser();
  return await listarCategoriasAdmin();
};

export const crearCategoriaAdmin = async (nombre, tipo = 'Técnica') => {
  requireAdminUser();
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
  requireAdminUser();
  await alternarEstadoCategoria(Number(idCategoria), Number(estadoActual));
  return { ok: true };
};

export const obtenerHabilidadesAdmin = async () => {
  requireAdminUser();
  return await listarHabilidadesAdmin();
};

export const crearHabilidadAdmin = async ({ idCategoria, nombre, descripcion = '' }) => {
  requireAdminUser();
  const catId = Number(idCategoria);
  if (!Number.isInteger(catId) || catId <= 0) {
    return { ok: false, error: 'Selecciona una categoría válida para la habilidad.' };
  }
  const nombreLimpio = nombre ? nombre.trim() : '';
  if (nombreLimpio.length < 2) {
    return { ok: false, error: 'El nombre de la habilidad debe tener al menos 2 caracteres.' };
  }

  const duplicada = await existeHabilidadEnCategoria(catId, nombreLimpio);
  if (duplicada) {
    return { ok: false, error: 'Ya existe esa habilidad en la categoría seleccionada.' };
  }

  try {
    await insertarHabilidad({
      idCategoria: catId,
      nombre: nombreLimpio,
      descripcion: descripcion ? descripcion.trim() : '',
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: 'No se pudo guardar la habilidad.' };
  }
};

export const obtenerIntercambiosAdmin = async (filtro = 'En revisión') => {
  requireAdminUser();
  return await listarIntercambiosAdmin(filtro);
};

export const resolverDisputaAdmin = async (idIntercambio, accion) => {
  const admin = requireAdminUser();
  try {
    await resolverIntercambioAdmin({
      idIntercambio: Number(idIntercambio),
      accion,
      idAdmin: admin.id_usuario,
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};