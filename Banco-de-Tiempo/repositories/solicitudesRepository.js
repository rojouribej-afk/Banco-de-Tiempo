import { getDb } from '../database/database';

export const obtenerSaldoDisponible = async (idUsuario) => {
  const db = await getDb();
  const row = await db.getFirstAsync(
    'SELECT COALESCE(SUM(cantidad), 0) AS saldo FROM movimiento_credito WHERE id_usuario = ?',
    [idUsuario]
  );
  return row ? Number(row.saldo) : 0;
};

export const crearSolicitud = async ({ idUsuario, idServicio, fechaProgramada, horas, mensaje }) => {
  const db = await getDb();
  const res = await db.runAsync(
    `INSERT INTO solicitud (id_usuario, id_servicio, fecha_programada, horas, mensaje, estado)
     VALUES (?, ?, ?, ?, ?, 'PENDIENTE')`,
    [idUsuario, idServicio, fechaProgramada, horas, mensaje || null]
  );
  return res.lastInsertRowId;
};

export const listarSolicitudesRecibidas = async (idVendedor) => {
  const db = await getDb();
  return await db.getAllAsync(
    `SELECT so.id_solicitud,
            so.id_usuario AS id_cliente,
            se.id_servicio,
            se.nombre AS servicio,
            cl.nombre AS cliente,
            so.fecha_programada,
            so.horas,
            so.mensaje,
            so.estado,
            i.id_intercambio,
            i.estado AS estado_intercambio
     FROM solicitud so
     JOIN servicio se ON se.id_servicio = so.id_servicio
     JOIN usuario cl ON cl.id_usuario = so.id_usuario
     LEFT JOIN intercambio i ON i.id_solicitud = so.id_solicitud
     WHERE se.id_usuario = ?
     ORDER BY so.fecha_solicitud DESC`,
    [idVendedor]
  );
};

export const aceptarSolicitudConIntercambio = async (idSolicitud, idVendedor) => {
  const db = await getDb();
  let idIntercambioCreado = null;

  await db.withTransactionAsync(async () => {
    const sol = await db.getFirstAsync(
      `SELECT so.*, se.nombre AS servicio_nombre
       FROM solicitud so
       JOIN servicio se ON se.id_servicio = so.id_servicio
       WHERE so.id_solicitud = ? AND so.estado = 'PENDIENTE' AND se.id_usuario = ?`,
      [idSolicitud, idVendedor]
    );
    if (!sol) {
      throw new Error('La solicitud ya fue atendida, no existe o no te pertenece.');
    }

    const saldoRow = await db.getFirstAsync(
      'SELECT COALESCE(SUM(cantidad), 0) AS saldo FROM movimiento_credito WHERE id_usuario = ?',
      [sol.id_usuario]
    );
    const saldoCliente = saldoRow ? Number(saldoRow.saldo) : 0;
    if (saldoCliente < Number(sol.horas)) {
      throw new Error('El cliente ya no cuenta con saldo suficiente para cubrir este intercambio (RN-008).');
    }

    await db.runAsync(
      `UPDATE solicitud SET estado = 'ACEPTADA' WHERE id_solicitud = ?`,
      [idSolicitud]
    );

    const resInt = await db.runAsync(
      `INSERT INTO intercambio (id_solicitud, estado) VALUES (?, 'PROGRAMADO')`,
      [idSolicitud]
    );
    idIntercambioCreado = resInt.lastInsertRowId;

    await db.runAsync(
      `INSERT INTO movimiento_credito (id_usuario, id_intercambio, tipo, cantidad)
       VALUES (?, ?, 'RETENCION', ?)`,
      [sol.id_usuario, idIntercambioCreado, -Math.abs(sol.horas)]
    );

    await db.runAsync(
      `INSERT INTO historial (id_usuario, id_intercambio, accion, detalle)
       VALUES (?, ?, 'SOLICITUD_ACEPTADA', ?)`,
      [idVendedor, idIntercambioCreado, `Solicitud ${idSolicitud} (${sol.servicio_nombre}) aceptada`]
    );
  });

  return idIntercambioCreado;
};

export const rechazarSolicitud = async (idSolicitud, idVendedor) => {
  const db = await getDb();
  const res = await db.runAsync(
    `UPDATE solicitud SET estado = 'RECHAZADA'
     WHERE id_solicitud = ? AND estado = 'PENDIENTE'
       AND id_servicio IN (SELECT id_servicio FROM servicio WHERE id_usuario = ?)`,
    [idSolicitud, idVendedor]
  );
  if (res.changes === 0) {
    throw new Error('No se encontró una solicitud pendiente que te pertenezca.');
  }
};