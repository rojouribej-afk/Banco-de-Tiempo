import {
  alternarFavorito,
  insertarServicio,
  listarCategoriasActivas,
  listarResenasPorVendedor,
  listarServiciosActivos,
  listarServiciosPorUsuario,
  obtenerServicioPorId,
} from '../repositories/serviciosRepository';
import { requireCurrentUser } from '../database/session';

export const obtenerCategorias = async () => {
  return await listarCategoriasActivas();
};

export const explorarServicios = async (busqueda = '', categoria = 'Todas') => {
  const user = requireCurrentUser();
  return await listarServiciosActivos({ idUsuarioActual: user.id_usuario, busqueda, categoria });
};

export const obtenerDetalleServicio = async (idServicio) => {
  const servicio = await obtenerServicioPorId(Number(idServicio));
  if (!servicio) return null;
  const resenas = await listarResenasPorVendedor(servicio.id_usuario);
  return { ...servicio, resenas };
};

export const obtenerMisServicios = async () => {
  const user = requireCurrentUser();
  return await listarServiciosPorUsuario(user.id_usuario);
};

export const publicarServicio = async ({
  idCategoria,
  nombre,
  descripcion,
  horas,
  modalidad,
  disponibilidad,
}) => {
  const user = requireCurrentUser();
  if (!nombre || nombre.trim().length < 3) {
    return { ok: false, error: 'El título del servicio debe tener al menos 3 caracteres.' };
  }
  if (!idCategoria) {
    return { ok: false, error: 'Selecciona una categoría válida.' };
  }
  const numHoras = Number(String(horas).replace(',', '.'));
  if (!Number.isInteger(numHoras) || numHoras <= 0) {
    return { ok: false, error: 'Las horas deben ser un número entero mayor a 0.' };
  }
  if (!['Presencial', 'Virtual', 'Mixta'].includes(modalidad)) {
    return { ok: false, error: 'Modalidad inválida.' };
  }

  const idServicio = await insertarServicio({
    idUsuario: user.id_usuario,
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
  const user = requireCurrentUser();
  return await alternarFavorito(user.id_usuario, Number(idServicio));
};