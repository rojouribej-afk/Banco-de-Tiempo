import {
  alternarFavorito,
  insertarServicio,
  listarCategoriasActivas,
  listarServiciosActivos,
  listarServiciosPorUsuario,
  obtenerServicioPorId,
} from '../repositories/serviciosRepository';
import { getCurrentUser } from '../database/session';

export const obtenerCategorias = async () => {
  return await listarCategoriasActivas();
};

export const explorarServicios = async (busqueda = '', categoria = 'Todas') => {
  const user = getCurrentUser();
  const idUsuarioActual = user ? user.id_usuario : 2;
  return await listarServiciosActivos({ idUsuarioActual, busqueda, categoria });
};

export const obtenerDetalleServicio = async (idServicio) => {
  return await obtenerServicioPorId(Number(idServicio));
};

export const obtenerMisServicios = async () => {
  const user = getCurrentUser();
  const idUsuario = user ? user.id_usuario : 2;
  return await listarServiciosPorUsuario(idUsuario);
};

export const publicarServicio = async ({
  idCategoria,
  nombre,
  descripcion,
  horas,
  modalidad,
  disponibilidad,
}) => {
  if (!nombre || nombre.trim().length < 3) {
    return { ok: false, error: 'El título del servicio es obligatorio.' };
  }
  if (!idCategoria) {
    return { ok: false, error: 'Selecciona una categoría válida.' };
  }
  const numHoras = Number(horas);
  if (Number.isNaN(numHoras) || numHoras <= 0) {
    return { ok: false, error: 'La duración en horas debe ser mayor a 0.' };
  }
  if (!['Presencial', 'Virtual', 'Mixta'].includes(modalidad)) {
    return { ok: false, error: 'Modalidad inválida.' };
  }

  const user = getCurrentUser();
  const idUsuario = user ? user.id_usuario : 2;

  const idServicio = await insertarServicio({
    idUsuario,
    idCategoria: Number(idCategoria),
    nombre: nombre.trim(),
    descripcion: descripcion ? descripcion.trim() : null,
    horas: numHoras,
    modalidad,
    disponibilidad: disponibilidad ? disponibilidad.trim() : null,
  });

  return { ok: true, idServicio };
};

export const toggleFavoritoServicio = async (idServicio) => {
  const user = getCurrentUser();
  const idUsuario = user ? user.id_usuario : 2;
  return await alternarFavorito(idUsuario, Number(idServicio));
};
