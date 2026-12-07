import { getDb } from '../database/database';

export const obtenerIntercambioDetalle = async (idIntercambio) => {
  const db = await getDb();
  return await db.getFirstAsync(
    `SELECT i.*,
            so.id_usuario AS id_cliente,
            so.fecha_programada,
            so.horas,
            so.mensaje,
            se.id_servicio,
            se.id_usuario AS id_vendedor,
            se.nombre AS servicio_nombre,
            cl.nombre AS cliente_nombre,
            ve.nombre AS vendedor_nombre
     FROM intercambio i
     JOIN solicitud so ON so.id_solicitud = i.id_solicitud
     JOIN servicio se ON se.id_servicio = so.id_servicio
     JOIN usuario cl ON cl.id_usuario = so.id_usuario
     JOIN usuario ve ON ve.id_usuario = se.id_usuario
     WHERE i.id_intercambio = ?`,
    [idIntercambio]
  );
};

export const marcarComoImpartido = async (idIntercambio, idVendedor) => {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    const det = await db.getFirstAsync(
      `SELECT i.id_intercambio, so.horas, se.nombre AS servicio_nombre
       FROM intercambio i
       JOIN solicitud so ON so.id_solicitud = i.id_solicitud
       JOIN servicio se ON se.id_servicio = so.id_servicio
       WHERE i.id_intercambio = ? AND i.estado = 'PROGRAMADO' AND se.id_usuario = ?`,
      [idIntercambio, idVendedor]
    );
    if (!det) {
      throw new Error('Solo el vendedor puede marcar como impartido un intercambio programado.');
    }

    await db.runAsync(
      `UPDATE intercambio
       SET estado = 'IMPARTIDO', horas_realizadas = ?, fecha_impartido = CURRENT_TIMESTAMP
       WHERE id_intercambio = ?`,
      [det.horas, idIntercambio]
    );

    await db.runAsync(
      `INSERT INTO historial (id_usuario, id_intercambio, accion, detalle)
       VALUES (?, ?, 'SERVICIO_IMPARTIDO', ?)`,
      [idVendedor, idIntercambio, `Servicio "${det.servicio_nombre}" marcado como impartido`]
    );
  });
};

export const cancelarIntercambioConDevolucion = async (idIntercambio, idUsuario) => {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    const det = await db.getFirstAsync(
      `SELECT i.id_intercambio, so.id_usuario AS id_cliente, so.horas
       FROM intercambio i
       JOIN solicitud so ON so.id_solicitud = i.id_solicitud
       JOIN servicio se ON se.id_servicio = so.id_servicio
       WHERE i.id_intercambio = ?
         AND i.estado IN ('PROGRAMADO', 'IMPARTIDO')
         AND (so.id_usuario = ? OR se.id_usuario = ?)`,
      [idIntercambio, idUsuario, idUsuario]
    );
    if (!det) {
      throw new Error('No se puede cancelar este intercambio o no tienes permiso.');
    }

    await db.runAsync(
      `UPDATE intercambio SET estado = 'CANCELADO', fecha_cierre = CURRENT_TIMESTAMP WHERE id_intercambio = ?`,
      [idIntercambio]
    );

    await db.runAsync(
      `INSERT INTO movimiento_credito (id_usuario, id_intercambio, tipo, cantidad)
       VALUES (?, ?, 'DEVOLUCION', ?)`,
      [det.id_cliente, idIntercambio, Math.abs(det.horas)]
    );

    await db.runAsync(
      `INSERT INTO historial (id_usuario, id_intercambio, accion, detalle)
       VALUES (?, ?, 'INTERCAMBIO_CANCELADO', 'Créditos devueltos al cliente')`,
      [idUsuario, idIntercambio]
    );
  });
};

export const pagarIntercambio = async (idIntercambio, idCliente) => {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    const det = await db.getFirstAsync(
      `SELECT i.id_intercambio, se.id_usuario AS id_vendedor, so.horas, se.nombre AS servicio_nombre
       FROM intercambio i
       JOIN solicitud so ON so.id_solicitud = i.id_solicitud
       JOIN servicio se ON se.id_servicio = so.id_servicio
       WHERE i.id_intercambio = ? AND i.estado = 'IMPARTIDO' AND so.id_usuario = ?`,
      [idIntercambio, idCliente]
    );
    if (!det) {
      throw new Error('Solo el cliente puede pagar un intercambio en estado IMPARTIDO.');
    }

    await db.runAsync(
      `UPDATE intercambio SET estado = 'COMPLETADO', fecha_cierre = CURRENT_TIMESTAMP WHERE id_intercambio = ?`,
      [idIntercambio]
    );

    await db.runAsync(
      `INSERT INTO movimiento_credito (id_usuario, id_intercambio, tipo, cantidad)
       VALUES (?, ?, 'COBRO', ?)`,
      [det.id_vendedor, idIntercambio, Math.abs(det.horas)]
    );

    await db.runAsync(
      `INSERT INTO historial (id_usuario, id_intercambio, accion, detalle)
       VALUES (?, ?, 'SERVICIO_PAGADO', ?)`,
      [idCliente, idIntercambio, `Pago de ${det.horas} créditos por ${det.servicio_nombre}`]
    );
  });
};

export const reportarProblemaIntercambio = async (idIntercambio, idUsuario) => {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    const det = await db.getFirstAsync(
      `SELECT i.id_intercambio
       FROM intercambio i
       JOIN solicitud so ON so.id_solicitud = i.id_solicitud
       JOIN servicio se ON se.id_servicio = so.id_servicio
       WHERE i.id_intercambio = ?
         AND i.estado IN ('PROGRAMADO', 'IMPARTIDO')
         AND (so.id_usuario = ? OR se.id_usuario = ?)`,
      [idIntercambio, idUsuario, idUsuario]
    );
    if (!det) {
      throw new Error('Solo se pueden reportar intercambios activos en los que participas.');
    }

    await db.runAsync(
      `UPDATE intercambio SET estado = 'EN_REVISION' WHERE id_intercambio = ?`,
      [idIntercambio]
    );

    await db.runAsync(
      `INSERT INTO historial (id_usuario, id_intercambio, accion, detalle)
       VALUES (?, ?, 'INTERCAMBIO_EN_REVISION', 'Problema reportado por el usuario')`,
      [idUsuario, idIntercambio]
    );
  });
};

export const guardarCalificacion = async ({ idIntercambio, idUsuario, estrellas, comentario }) => {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    const det = await db.getFirstAsync(
      `SELECT i.id_intercambio
       FROM intercambio i
       JOIN solicitud so ON so.id_solicitud = i.id_solicitud
       WHERE i.id_intercambio = ? AND i.estado = 'COMPLETADO' AND so.id_usuario = ?`,
      [idIntercambio, idUsuario]
    );
    if (!det) {
      throw new Error('Solo el cliente puede calificar un intercambio completado.');
    }

    await db.runAsync(
      `INSERT INTO calificacion (id_intercambio, id_usuario, estrellas, comentario)
       VALUES (?, ?, ?, ?)`,
      [idIntercambio, idUsuario, estrellas, comentario || null]
    );

    await db.runAsync(
      `INSERT INTO historial (id_usuario, id_intercambio, accion, detalle)
       VALUES (?, ?, 'SERVICIO_CALIFICADO', ?)`,
      [idUsuario, idIntercambio, `${estrellas} estrellas`]
    );
  });
};

export const procesarCobrosAutomaticos72h = async () => {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    const vencidos = await db.getAllAsync(
      `SELECT i.id_intercambio, se.id_usuario AS id_vendedor, so.horas, se.nombre AS servicio_nombre
       FROM intercambio i
       JOIN solicitud so ON so.id_solicitud = i.id_solicitud
       JOIN servicio se ON se.id_servicio = so.id_servicio
       WHERE i.estado = 'IMPARTIDO'
         AND i.fecha_impartido IS NOT NULL
         AND datetime(i.fecha_impartido, '+72 hours') <= datetime('now')`
    );

    for (const item of vencidos) {
      const upd = await db.runAsync(
        `UPDATE intercambio
         SET estado = 'COMPLETADO', fecha_cierre = CURRENT_TIMESTAMP
         WHERE id_intercambio = ? AND estado = 'IMPARTIDO'`,
        [item.id_intercambio]
      );
      if (upd.changes > 0) {
        await db.runAsync(
          `INSERT INTO movimiento_credito (id_usuario, id_intercambio, tipo, cantidad)
           VALUES (?, ?, 'COBRO', ?)`,
          [item.id_vendedor, item.id_intercambio, Math.abs(item.horas)]
        );
        await db.runAsync(
          `INSERT INTO historial (id_usuario, id_intercambio, accion, detalle)
           VALUES (?, ?, 'COBRO_AUTOMATICO_72H', ?)`,
          [item.id_vendedor, item.id_intercambio, `Cobro automático tras 72h por ${item.servicio_nombre}`]
        );
      }
    }
  });
};

export const listarCobrosVendedor = async (idVendedor) => {
  const db = await getDb();
  const resumen = await db.getFirstAsync(
    `SELECT
       COALESCE(SUM(CASE WHEN i.estado = 'COMPLETADO' THEN so.horas ELSE 0 END), 0) AS creditos_cobrados,
       COALESCE(SUM(CASE WHEN i.estado IN ('IMPARTIDO', 'EN_REVISION') THEN so.horas ELSE 0 END), 0) AS creditos_por_cobrar
     FROM intercambio i
     JOIN solicitud so ON so.id_solicitud = i.id_solicitud
     JOIN servicio se ON se.id_servicio = so.id_servicio
     WHERE se.id_usuario = ?`,
    [idVendedor]
  );

  const lista = await db.getAllAsync(
    `SELECT i.id_intercambio, i.estado, i.fecha_impartido, i.fecha_cierre,
            se.nombre AS servicio, cl.nombre AS cliente, so.horas
     FROM intercambio i
     JOIN solicitud so ON so.id_solicitud = i.id_solicitud
     JOIN servicio se ON se.id_servicio = so.id_servicio
     JOIN usuario cl ON cl.id_usuario = so.id_usuario
     WHERE se.id_usuario = ?
     ORDER BY i.id_intercambio DESC`,
    [idVendedor]
  );

  return { resumen, lista };
};

export const listarFavoritosUsuario = async (idUsuario) => {
  const db = await getDb();
  return await db.getAllAsync(
    `SELECT se.id_servicio, se.nombre AS servicio, se.horas, se.modalidad,
            u.nombre AS vendedor, f.fecha_agregado
     FROM favorito f
     JOIN servicio se ON se.id_servicio = f.id_servicio
     JOIN usuario u ON u.id_usuario = se.id_usuario
     WHERE f.id_usuario = ?
     ORDER BY f.fecha_agregado DESC`,
    [idUsuario]
  );
};

export const listarHistorialUsuario = async (idUsuario) => {
  const db = await getDb();
  const completados = await db.getAllAsync(
    `SELECT i.id_intercambio, se.nombre AS servicio, i.estado, i.fecha_cierre, so.fecha_programada,
            so.horas, ve.nombre AS vendedor, ca.estrellas
     FROM intercambio i
     JOIN solicitud so ON so.id_solicitud = i.id_solicitud
     JOIN servicio se ON se.id_servicio = so.id_servicio
     JOIN usuario ve ON ve.id_usuario = se.id_usuario
     LEFT JOIN calificacion ca ON ca.id_intercambio = i.id_intercambio
     WHERE so.id_usuario = ? AND i.estado = 'COMPLETADO'
     ORDER BY COALESCE(i.fecha_cierre, so.fecha_programada) DESC`,
    [idUsuario]
  );

  const incompletos = await db.getAllAsync(
    `SELECT so.id_solicitud, i.id_intercambio, se.nombre AS servicio,
            so.estado AS estado_solicitud, i.estado AS estado_intercambio,
            so.fecha_programada, so.horas, ve.nombre AS vendedor
     FROM solicitud so
     JOIN servicio se ON se.id_servicio = so.id_servicio
     JOIN usuario ve ON ve.id_usuario = se.id_usuario
     LEFT JOIN intercambio i ON i.id_solicitud = so.id_solicitud
     WHERE so.id_usuario = ?
       AND (i.id_intercambio IS NULL OR i.estado <> 'COMPLETADO')
     ORDER BY so.fecha_solicitud DESC`,
    [idUsuario]
  );

  const favoritos = await listarFavoritosUsuario(idUsuario);
  return { completados, incompletos, favoritos };
};