import { getDb } from '../database/database';

export const obtenerResumenCreditos = async (idUsuario) => {
  const db = await getDb();
  const row = await db.getFirstAsync(
    `SELECT
       COALESCE(SUM(m.cantidad), 0) AS saldo_disponible,
       COALESCE((
         SELECT -SUM(r.cantidad)
         FROM movimiento_credito r
         JOIN intercambio i ON i.id_intercambio = r.id_intercambio
         WHERE r.id_usuario = ? AND r.tipo = 'RETENCION'
           AND i.estado IN ('PROGRAMADO', 'IMPARTIDO', 'EN_REVISION')
       ), 0) AS saldo_retenido
     FROM movimiento_credito m
     WHERE m.id_usuario = ?`,
    [idUsuario, idUsuario]
  );
  return row || { saldo_disponible: 0, saldo_retenido: 0 };
};

export const listarMovimientosUsuario = async (idUsuario) => {
  const db = await getDb();
  return await db.getAllAsync(
    `SELECT m.id_movimiento, m.fecha, m.tipo, m.cantidad, m.id_intercambio,
            se.nombre AS servicio_nombre
     FROM movimiento_credito m
     LEFT JOIN intercambio i ON i.id_intercambio = m.id_intercambio
     LEFT JOIN solicitud so ON so.id_solicitud = i.id_solicitud
     LEFT JOIN servicio se ON se.id_servicio = so.id_servicio
     WHERE m.id_usuario = ?
     ORDER BY m.fecha DESC, m.id_movimiento DESC`,
    [idUsuario]
  );
};
