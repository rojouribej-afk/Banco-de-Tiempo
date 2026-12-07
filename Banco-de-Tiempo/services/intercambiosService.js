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
  procesarCobrosAutomaticos72h,
  reportarProblemaIntercambio,
} from '../repositories/intercambiosRepository';
import { obtenerServicioPorId } from '../repositories/serviciosRepository';
import { requireCurrentUser } from '../database/session';

export const obtenerSaldoActual = async () => {
  const user = requireCurrentUser();
  await procesarCobrosAutomaticos72h();
  return await obtenerSaldoDisponible(user.id_usuario);
};

export const enviarSolicitudServicio = async ({ idServicio, fechaProgramada, horas, mensaje }) => {
  const user = requireCurrentUser();
  const servicio = await obtenerServicioPorId(Number(idServicio));

  if (
    !servicio ||
    servicio.estado !== 'ACTIVO' ||
    servicio.cat_estado !== 1 ||
    servicio.usr_estado !== 1
  ) {
    return { ok: false, error: 'Este servicio no está disponible actualmente (RN-007).' };
  }
  if (servicio.id_usuario === user.id_usuario) {
    return { ok: false, error: 'No puedes solicitar tu propio servicio (RN-006).' };
  }

  const fechaLimpia = (fechaProgramada || '').trim();
  const timestamp = Date.parse(fechaLimpia.replace(' ', 'T'));
  if (!fechaLimpia || Number.isNaN(timestamp) || timestamp <= Date.now()) {
    return { ok: false, error: 'Ingresa una fecha y hora futura válida (YYYY-MM-DD HH:MM:SS).' };
  }

  const numHoras = Number(String(horas).replace(',', '.'));
  if (!Number.isInteger(numHoras) || numHoras <= 0) {
    return { ok: false, error: 'Las horas deben ser un número entero mayor a 0.' };
  }

  const saldo = await obtenerSaldoDisponible(user.id_usuario);
  if (saldo < numHoras) {
    return {
      ok: false,
      error: `Saldo insuficiente (tienes ${saldo} créditos y requieres ${numHoras}) (RN-008).`,
    };
  }

  const idSolicitud = await crearSolicitud({
    idUsuario: user.id_usuario,
    idServicio: Number(idServicio),
    fechaProgramada: fechaLimpia,
    horas: numHoras,
    mensaje: mensaje ? mensaje.trim() : null,
  });

  return { ok: true, idSolicitud };
};

export const obtenerSolicitudesVendedor = async () => {
  const user = requireCurrentUser();
  return await listarSolicitudesRecibidas(user.id_usuario);
};

export const aceptarSolicitud = async (idSolicitud) => {
  const user = requireCurrentUser();
  try {
    const idIntercambio = await aceptarSolicitudConIntercambio(Number(idSolicitud), user.id_usuario);
    return { ok: true, idIntercambio };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};

export const declinarSolicitud = async (idSolicitud) => {
  const user = requireCurrentUser();
  try {
    await rechazarSolicitud(Number(idSolicitud), user.id_usuario);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};

export const obtenerDetalleIntercambio = async (idIntercambio) => {
  requireCurrentUser();
  await procesarCobrosAutomaticos72h();
  return await obtenerIntercambioDetalle(Number(idIntercambio));
};

export const impartirIntercambio = async (idIntercambio) => {
  const user = requireCurrentUser();
  try {
    await marcarComoImpartido(Number(idIntercambio), user.id_usuario);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};

export const cancelarIntercambio = async (idIntercambio) => {
  const user = requireCurrentUser();
  try {
    await cancelarIntercambioConDevolucion(Number(idIntercambio), user.id_usuario);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};

export const confirmarPagoServicio = async (idIntercambio) => {
  const user = requireCurrentUser();
  try {
    await pagarIntercambio(Number(idIntercambio), user.id_usuario);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};

export const reportarIntercambio = async (idIntercambio) => {
  const user = requireCurrentUser();
  try {
    await reportarProblemaIntercambio(Number(idIntercambio), user.id_usuario);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
};

export const calificarIntercambio = async ({ idIntercambio, estrellas, comentario }) => {
  const user = requireCurrentUser();
  const numEstrellas = Number(estrellas);
  if (!Number.isInteger(numEstrellas) || numEstrellas < 1 || numEstrellas > 5) {
    return { ok: false, error: 'Selecciona entre 1 y 5 estrellas.' };
  }
  try {
    await guardarCalificacion({
      idIntercambio: Number(idIntercambio),
      idUsuario: user.id_usuario,
      estrellas: numEstrellas,
      comentario: comentario ? comentario.trim() : null,
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e?.message?.includes('UNIQUE') ? 'Este intercambio ya fue calificado (RN-011).' : e.message };
  }
};

export const obtenerResumenCobros = async () => {
  const user = requireCurrentUser();
  await procesarCobrosAutomaticos72h();
  return await listarCobrosVendedor(user.id_usuario);
};

export const obtenerHistorial = async () => {
  const user = requireCurrentUser();
  await procesarCobrosAutomaticos72h();
  return await listarHistorialUsuario(user.id_usuario);
};

export const obtenerFavoritos = async () => {
  const user = requireCurrentUser();
  return await listarFavoritosUsuario(user.id_usuario);
};