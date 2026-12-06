import { getDb } from '../database/database';

export const obtenerPerfilUsuario = async (idUsuario) => {
  const db = await getDb();
  const usuario = await db.getFirstAsync(
    `SELECT id_usuario, id_rol, nombre, correo, telefono, biografia, estado
     FROM usuario
     WHERE id_usuario = ?`,
    [idUsuario]
  );

  if (!usuario) return null;

  const habilidades = await db.getAllAsync(
    `SELECT h.id_habilidad, h.nombre, c.nombre AS categoria
     FROM usuario_habilidad uh
     JOIN habilidad h ON h.id_habilidad = uh.id_habilidad
     JOIN categoria c ON c.id_categoria = h.id_categoria
     WHERE uh.id_usuario = ?
     ORDER BY c.nombre, h.nombre`,
    [idUsuario]
  );

  const calificaciones = await db.getAllAsync(
    `SELECT ca.id_calificacion AS id, re.nombre AS reviewer, se.nombre AS servicio,
            ca.estrellas, ca.comentario, ca.fecha
     FROM calificacion ca
     JOIN usuario re ON re.id_usuario = ca.id_usuario
     JOIN intercambio i ON i.id_intercambio = ca.id_intercambio
     JOIN solicitud so ON so.id_solicitud = i.id_solicitud
     JOIN servicio se ON se.id_servicio = so.id_servicio
     WHERE se.id_usuario = ? AND i.estado = 'COMPLETADO'
     ORDER BY ca.fecha DESC`,
    [idUsuario]
  );

  return { usuario, habilidades, calificaciones };
};

export const correoUsadoPorOtroUsuario = async (correo, idUsuario) => {
  const db = await getDb();
  const usuario = await db.getFirstAsync(
    'SELECT id_usuario FROM usuario WHERE LOWER(correo) = LOWER(?) AND id_usuario <> ?',
    [correo, idUsuario]
  );
  return Boolean(usuario);
};

export const guardarPerfilUsuario = async ({
  idUsuario,
  nombre,
  correo,
  telefono,
  biografia,
  habilidadesIds,
}) => {
  const db = await getDb();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE usuario
       SET nombre = ?, correo = ?, telefono = ?, biografia = ?
       WHERE id_usuario = ?`,
      [nombre, correo, telefono || null, biografia || null, idUsuario]
    );

    await db.runAsync('DELETE FROM usuario_habilidad WHERE id_usuario = ?', [idUsuario]);
    for (const idHabilidad of habilidadesIds) {
      await db.runAsync(
        'INSERT OR IGNORE INTO usuario_habilidad (id_usuario, id_habilidad) VALUES (?, ?)',
        [idUsuario, idHabilidad]
      );
    }
  });

  return await obtenerPerfilUsuario(idUsuario);
};
