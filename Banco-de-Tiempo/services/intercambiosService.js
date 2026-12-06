import {
  aceptarSolicitudConIntercambio,
  crearSolicitud,
  listarSolicitudesRecibidas,
  obtenerSaldoDisponible,
  rechazarSolicitud,
} from '../repositories/solicitudesRepository';
import {
  cancelarIntercambioConDevolucion,
  guardarCalificacion,
  listarCobrosVendedor,
  listarFavoritosUsuario,
  listarHistorialUsuario,
  marcarComoImpartido,
  obtenerIntercambioDetalle,
  pagarIntercambio,
  reportarProblemaIntercambio,
} from '../repositories/intercambiosRepository';
import { obtenerServicioPorId } from '../repositories/serviciosRepository';
import { getCurrentUser } from '../database/session';

export const obtenerSaldoActual = async () => {
  const user = getCurrentUser();
  const idUsuario = user ? user.id_usuario : 2;
  return await obtenerSaldoDisponible(idUsuario);
};

export const enviarSolicitudServicio = async ({ idServicio, fechaProgramada, horas, mensaje }) => {
  const user = getCurrentUser();
  const idUsuario = user ? user.id_usuario : 2;

  const servicio = await obtenerServicioPorId(Number(idServicio));
  if (!servicio) {
    return { ok: false, error: 'Servicio no encontrado.' };
  }
  if (servicio.id_usuario === idUsuario) {
    return { ok: false, error: 'No puedes solicitar tu propio servicio (RN-006).' };
  }

  const numHoras = Number(horas);
  if (Number.isNaN(numHoras) || numHoras <= 0) {
    return { ok: false, error: 'Las horas solicitadas deben ser mayores a 0.' };
  }

  const saldo = await obtenerSaldoDisponible(idUsuario);
  if (saldo < numHoras) {
    return {
      ok: false,
      error: `Saldo insuficiente (tienes ${saldo} créditos y requieres ${numHoras}) (RN-008).`,
    };
  }

  const idSolicitud = await crearSolicitud({
    idUsuario,
    idServicio: Number(idServicio),
    fechaProgramada: fechaProgramada || '2026-11-15 10:00:00',
    horas: numHoras,
    mensaje,
  });

  return { ok: true, idSolicitud };
};

export const obtenerSolicitudesVendedor = async () => {
  const user = getCurrentUser();
  const idVendedor = user ? user.id_usuario : 2;
  return await listarSolicitudesRecibidas(idVendedor);
};

export const aceptarSolicitud = async (idSolicitud) => {
  const user = getCurrentUser();
  const idVendedor = user ? user.id_usuario : 2;
  try {
    const idIntercambio = await aceptarSolicitudConIntercambio(Number(idSolicitud), idVendedor);
    return { ok: true, idIntercambio };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};

export const declinarSolicitud = async (idSolicitud) => {
  await rechazarSolicitud(Number(idSolicitud));
  return { ok: true };
};

export const obtenerDetalleIntercambio = async (idIntercambio) => {
  return await obtenerIntercambioDetalle(Number(idIntercambio));
};

export const impartirIntercambio = async (idIntercambio) => {
  const user = getCurrentUser();
  const idVendedor = user ? user.id_usuario : 2;
  try {
    await marcarComoImpartido(Number(idIntercambio), idVendedor);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};

export const cancelarIntercambio = async (idIntercambio) => {
  const user = getCurrentUser();
  const idUsuario = user ? user.id_usuario : 2;
  try {
    await cancelarIntercambioConDevolucion(Number(idIntercambio), idUsuario);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};

export const confirmarPagoServicio = async (idIntercambio) => {
  const user = getCurrentUser();
  const idCliente = user ? user.id_usuario : 2;
  try {
    await pagarIntercambio(Number(idIntercambio), idCliente);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};

export const reportarIntercambio = async (idIntercambio) => {
  const user = getCurrentUser();
  const idUsuario = user ? user.id_usuario : 2;
  await reportarProblemaIntercambio(Number(idIntercambio), idUsuario);
  return { ok: true };
};

export const calificarIntercambio = async ({ idIntercambio, estrellas, comentario }) => {
  const user = getCurrentUser();
  const idUsuario = user ? user.id_usuario : 2;
  const numEstrellas = Number(estrellas);
  if (numEstrellas < 1 || numEstrellas > 5) {
    return { ok: false, error: 'Selecciona entre 1 y 5 estrellas.' };
  }
  try {
    await guardarCalificacion({
      idIntercambio: Number(idIntercambio),
      idUsuario,
      estrellas: numEstrellas,
      comentario,
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: 'Este intercambio ya fue calificado (RN-011).' };
  }
};

export const obtenerResumenCobros = async () => {
  const user = getCurrentUser();
  const idVendedor = user ? user.id_usuario : 2;
  return await listarCobrosVendedor(idVendedor);
};

export const obtenerHistorial = async () => {
  const user = getCurrentUser();
  const idUsuario = user ? user.id_usuario : 2;
  return await listarHistorialUsuario(idUsuario);
};

export const obtenerFavoritos = async () => {
  const user = getCurrentUser();
  const idUsuario = user ? user.id_usuario : 2;
  return await listarFavoritosUsuario(idUsuario);
};
