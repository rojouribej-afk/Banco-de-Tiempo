import { getDb } from '../database/database';

export const listarCategoriasActivas = async () => {
  const db = await getDb();
  return await db.getAllAsync(
    'SELECT * FROM categoria WHERE estado = 1 ORDER BY nombre ASC'
  );
};

export const listarServiciosActivos = async ({ idUsuarioActual, busqueda = '', categoria = 'Todas' }) => {
  const db = await getDb();
  const params = [idUsuarioActual, idUsuarioActual];
  let whereExtra = '';

  if (categoria && categoria !== 'Todas') {
    whereExtra += ' AND c.nombre = ?';
    params.push(categoria);
  }
  if (busqueda && busqueda.trim() !== '') {
    whereExtra += ' AND (se.nombre LIKE ? OR c.nombre LIKE ? OR u.nombre LIKE ?)';
    const term = `%${busqueda.trim()}%`;
    params.push(term, term, term);
  }

  return await db.getAllAsync(
    `SELECT se.id_servicio,
            se.id_usuario AS id_vendedor,
            se.nombre,
            se.descripcion,
            se.horas,
            se.modalidad,
            se.disponibilidad,
            c.nombre AS categoria,
            c.tipo AS tipo_categoria,
            u.nombre AS ofrecido_por,
            (
              SELECT ROUND(AVG(ca.estrellas), 1)
              FROM calificacion ca
              JOIN intercambio i ON i.id_intercambio = ca.id_intercambio
              JOIN solicitud so ON so.id_solicitud = i.id_solicitud
              JOIN servicio s2 ON s2.id_servicio = so.id_servicio
              WHERE s2.id_usuario = se.id_usuario
            ) AS reputacion,
            CASE WHEN f.id_favorito IS NOT NULL THEN 1 ELSE 0 END AS es_favorito
     FROM servicio se
     JOIN categoria c ON c.id_categoria = se.id_categoria
     JOIN usuario u ON u.id_usuario = se.id_usuario
     LEFT JOIN favorito f ON f.id_servicio = se.id_servicio AND f.id_usuario = ?
     WHERE se.estado = 'ACTIVO'
       AND c.estado = 1
       AND u.estado = 1
       AND se.id_usuario <> ?
       ${whereExtra}
     ORDER BY se.fecha_publicacion DESC`,
    params
  );
};

export const obtenerServicioPorId = async (idServicio) => {
  const db = await getDb();
  return await db.getFirstAsync(
    `SELECT se.*,
            c.nombre AS categoria,
            c.estado AS cat_estado,
            u.nombre AS ofrecido_por,
            u.estado AS usr_estado,
            (
              SELECT ROUND(AVG(ca.estrellas), 1)
              FROM calificacion ca
              JOIN intercambio i ON i.id_intercambio = ca.id_intercambio
              JOIN solicitud so ON so.id_solicitud = i.id_solicitud
              JOIN servicio s2 ON s2.id_servicio = so.id_servicio
              WHERE s2.id_usuario = se.id_usuario
            ) AS reputacion,
            (
              SELECT COUNT(*)
              FROM intercambio i
              JOIN solicitud so ON so.id_solicitud = i.id_solicitud
              JOIN servicio s2 ON s2.id_servicio = so.id_servicio
              WHERE s2.id_usuario = se.id_usuario AND i.estado = 'COMPLETADO'
            ) AS intercambios_totales
     FROM servicio se
     JOIN categoria c ON c.id_categoria = se.id_categoria
     JOIN usuario u ON u.id_usuario = se.id_usuario
     WHERE se.id_servicio = ?`,
    [idServicio]
  );
};

export const listarResenasPorVendedor = async (idVendedor) => {
  const db = await getDb();
  return await db.getAllAsync(
    `SELECT ca.id_calificacion AS id,
            re.nombre AS reviewer,
            se.nombre AS servicio,
            ca.estrellas,
            ca.comentario,
            ca.fecha
     FROM calificacion ca
     JOIN usuario re ON re.id_usuario = ca.id_usuario
     JOIN intercambio i ON i.id_intercambio = ca.id_intercambio
     JOIN solicitud so ON so.id_solicitud = i.id_solicitud
     JOIN servicio se ON se.id_servicio = so.id_servicio
     WHERE se.id_usuario = ? AND i.estado = 'COMPLETADO'
     ORDER BY ca.fecha DESC, ca.id_calificacion DESC`,
    [idVendedor]
  );
};

export const listarServiciosPorUsuario = async (idUsuario) => {
  const db = await getDb();
  return await db.getAllAsync(
    `SELECT se.*, c.nombre AS categoria
     FROM servicio se
     JOIN categoria c ON c.id_categoria = se.id_categoria
     WHERE se.id_usuario = ?
     ORDER BY se.id_servicio DESC`,
    [idUsuario]
  );
};

export const insertarServicio = async ({
  idUsuario,
  idCategoria,
  nombre,
  descripcion,
  horas,
  modalidad,
  disponibilidad,
}) => {
  const db = await getDb();
  const res = await db.runAsync(
    `INSERT INTO servicio (id_usuario, id_categoria, nombre, descripcion, horas, modalidad, disponibilidad, estado)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVO')`,
    [idUsuario, idCategoria, nombre, descripcion || null, horas, modalidad, disponibilidad || null]
  );
  return res.lastInsertRowId;
};

export const alternarFavorito = async (idUsuario, idServicio) => {
  const db = await getDb();
  const existe = await db.getFirstAsync(
    'SELECT id_favorito FROM favorito WHERE id_usuario = ? AND id_servicio = ?',
    [idUsuario, idServicio]
  );
  if (existe) {
    await db.runAsync('DELETE FROM favorito WHERE id_favorito = ?', [existe.id_favorito]);
    return false;
  }
  await db.runAsync(
    'INSERT INTO favorito (id_usuario, id_servicio) VALUES (?, ?)',
    [idUsuario, idServicio]
  );
  return true;
};