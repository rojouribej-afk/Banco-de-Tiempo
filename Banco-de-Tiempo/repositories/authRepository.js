import { getDb } from '../database/database';

export const buscarUsuarioPorCorreo = async (correo) => {
  const db = await getDb();
  return await db.getFirstAsync(
    `SELECT u.*, r.nombre AS rol_nombre
     FROM usuario u
     JOIN rol r ON r.id_rol = u.id_rol
     WHERE LOWER(u.correo) = LOWER(?)`,
    [correo.trim()]
  );
};

export const buscarUsuarioPorId = async (idUsuario) => {
  const db = await getDb();
  return await db.getFirstAsync(
    `SELECT u.*, r.nombre AS rol_nombre
     FROM usuario u
     JOIN rol r ON r.id_rol = u.id_rol
     WHERE u.id_usuario = ?`,
    [idUsuario]
  );
};

export const listarHabilidades = async () => {
  const db = await getDb();
  return await db.getAllAsync(
    `SELECT h.id_habilidad, h.nombre, c.nombre AS categoria
     FROM habilidad h
     JOIN categoria c ON c.id_categoria = h.id_categoria
     WHERE c.estado = 1
     ORDER BY c.nombre, h.nombre`
  );
};

export const insertarUsuarioConBienvenida = async ({
  nombre,
  correo,
  telefono,
  contrasena,
  habilidadesIds = [],
}) => {
  const db = await getDb();
  let nuevoId = null;

  await db.withTransactionAsync(async () => {
    const res = await db.runAsync(
      `INSERT INTO usuario (id_rol, nombre, correo, telefono, contrasena, estado)
       VALUES (1, ?, ?, ?, ?, 1)`,
      [nombre, correo, telefono || null, contrasena]
    );
    nuevoId = res.lastInsertRowId;

    for (const idHab of habilidadesIds) {
      await db.runAsync(
        'INSERT OR IGNORE INTO usuario_habilidad (id_usuario, id_habilidad) VALUES (?, ?)',
        [nuevoId, idHab]
      );
    }

    await db.runAsync(
      `INSERT INTO movimiento_credito (id_usuario, id_intercambio, tipo, cantidad)
       VALUES (?, NULL, 'BIENVENIDA', 2)`,
      [nuevoId]
    );
  });

  return await buscarUsuarioPorId(nuevoId);
};

export const obtenerResumenInicioUsuario = async (idUsuario) => {
  const db = await getDb();
  return await db.getFirstAsync(
    `SELECT
       u.id_usuario,
       u.nombre,
       COALESCE((SELECT SUM(m.cantidad) FROM movimiento_credito m WHERE m.id_usuario = u.id_usuario), 0) AS saldo,
       (SELECT ROUND(AVG(c.estrellas), 1)
          FROM calificacion c
          JOIN intercambio i ON i.id_intercambio = c.id_intercambio
          JOIN solicitud so  ON so.id_solicitud  = i.id_solicitud
          JOIN servicio se   ON se.id_servicio   = so.id_servicio
         WHERE se.id_usuario = u.id_usuario) AS reputacion,
       (SELECT COUNT(*)
          FROM solicitud so
          JOIN servicio se ON se.id_servicio = so.id_servicio
         WHERE se.id_usuario = u.id_usuario AND so.estado = 'PENDIENTE') AS solicitudes_por_responder
     FROM usuario u
     WHERE u.id_usuario = ?`,
    [idUsuario]
  );
};

export const obtenerProximoIntercambioUsuario = async (idUsuario) => {
  const db = await getDb();
  return await db.getFirstAsync(
    `SELECT i.id_intercambio, i.estado, se.nombre AS servicio, so.fecha_programada, so.horas,
            so.id_usuario AS id_cliente, se.id_usuario AS id_vendedor
     FROM intercambio i
     JOIN solicitud so ON so.id_solicitud = i.id_solicitud
     JOIN servicio se ON se.id_servicio = so.id_servicio
     WHERE (so.id_usuario = ? OR se.id_usuario = ?)
       AND i.estado IN ('PROGRAMADO', 'IMPARTIDO')
     ORDER BY so.fecha_programada ASC
     LIMIT 1`,
    [idUsuario, idUsuario]
  );
};