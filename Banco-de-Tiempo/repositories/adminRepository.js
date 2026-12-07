import { getDb } from '../database/database';

export const obtenerIndicadoresPanel = async () => {
  const db = await getDb();
  return await db.getFirstAsync(
    `SELECT
       (SELECT COUNT(*) FROM usuario WHERE estado = 1) AS usuarios_activos,
       (SELECT COUNT(*) FROM intercambio) AS intercambios,
       (SELECT COUNT(*) FROM intercambio WHERE estado = 'EN_REVISION') AS en_revision`
  );
};

export const listarUsuariosAdmin = async ({ busqueda = '', filtro = 'Todos' }) => {
  const db = await getDb();
  const params = [];
  let where = 'WHERE 1=1';

  if (filtro === 'Activos') {
    where += " AND u.estado = 1 AND r.nombre = 'Cliente/Vendedor'";
  } else if (filtro === 'Suspendidos') {
    where += ' AND u.estado = 0';
  } else if (filtro === 'Admins') {
    where += " AND r.nombre = 'Administrador'";
  }

  if (busqueda.trim() !== '') {
    where += ' AND (u.nombre LIKE ? OR u.correo LIKE ?)';
    const term = `%${busqueda.trim()}%`;
    params.push(term, term);
  }

  return await db.getAllAsync(
    `SELECT u.id_usuario, u.id_rol, u.nombre, u.correo, u.telefono, u.estado, r.nombre AS rol_nombre
     FROM usuario u
     JOIN rol r ON r.id_rol = u.id_rol
     ${where}
     ORDER BY u.id_usuario ASC`,
    params
  );
};

export const actualizarUsuarioAdmin = async ({ idUsuario, nombre, contrasena, estado, idRol }) => {
  const db = await getDb();
  if (contrasena && contrasena.trim() !== '') {
    await db.runAsync(
      'UPDATE usuario SET nombre = ?, contrasena = ?, estado = ?, id_rol = ? WHERE id_usuario = ?',
      [nombre, contrasena, estado, idRol, idUsuario]
    );
  } else {
    await db.runAsync(
      'UPDATE usuario SET nombre = ?, estado = ?, id_rol = ? WHERE id_usuario = ?',
      [nombre, estado, idRol, idUsuario]
    );
  }
};

export const listarReportesAdmin = async (filtroEstado = 'Todos') => {
  const db = await getDb();
  const esTodos = !filtroEstado || filtroEstado === 'Todos';
  const params = esTodos ? [] : [filtroEstado];
  const joinFiltro = esTodos ? '' : 'AND i.estado = ?';

  const resumen = await db.getFirstAsync(
    `SELECT
       COUNT(i.id_intercambio) AS total_intercambios,
       COALESCE(SUM(CASE WHEN ${esTodos ? "i.estado = 'COMPLETADO'" : '1 = 1'} THEN so.horas ELSE 0 END), 0) AS creditos_usados
     FROM intercambio i
     JOIN solicitud so ON so.id_solicitud = i.id_solicitud
     ${esTodos ? '' : 'WHERE i.estado = ?'}`,
    params
  );

  const porCategoria = await db.getAllAsync(
    `SELECT c.id_categoria, c.nombre AS categoria,
            COUNT(i.id_intercambio) AS intercambios,
            COALESCE(SUM(CASE WHEN i.id_intercambio IS NOT NULL THEN so.horas END), 0) AS horas_intercambiadas
     FROM categoria c
     LEFT JOIN servicio se ON se.id_categoria = c.id_categoria
     LEFT JOIN solicitud so ON so.id_servicio = se.id_servicio
     LEFT JOIN intercambio i ON i.id_solicitud = so.id_solicitud ${joinFiltro}
     GROUP BY c.id_categoria, c.nombre
     ORDER BY intercambios DESC, c.nombre ASC`,
    params
  );

  const sistema = await db.getFirstAsync(
    `SELECT
       (SELECT COUNT(*) FROM usuario WHERE estado = 1) AS usuarios_activos,
       (SELECT COUNT(*) FROM usuario WHERE estado = 0) AS usuarios_suspendidos,
       (SELECT COUNT(*) FROM servicio WHERE estado = 'ACTIVO') AS servicios_activos,
       (SELECT COUNT(*) FROM solicitud WHERE estado = 'PENDIENTE') AS solicitudes_pendientes,
       (SELECT COUNT(*) FROM intercambio WHERE estado = 'COMPLETADO') AS intercambios_completados,
       (SELECT COUNT(*) FROM intercambio WHERE estado = 'EN_REVISION') AS intercambios_en_revision,
       (SELECT COALESCE(SUM(cantidad), 0) FROM movimiento_credito) AS creditos_circulacion`
  );

  return { resumen, porCategoria, sistema };
};

export const listarCategoriasAdmin = async () => {
  const db = await getDb();
  return await db.getAllAsync(
    `SELECT c.id_categoria, c.nombre, c.tipo, c.estado,
            COUNT(se.id_servicio) AS servicios_asociados
     FROM categoria c
     LEFT JOIN servicio se ON se.id_categoria = c.id_categoria AND se.estado = 'ACTIVO'
     GROUP BY c.id_categoria, c.nombre, c.tipo, c.estado
     ORDER BY c.nombre ASC`
  );
};

export const insertarCategoria = async (nombre, tipo) => {
  const db = await getDb();
  const res = await db.runAsync(
    'INSERT INTO categoria (nombre, tipo, estado) VALUES (?, ?, 1)',
    [nombre, tipo]
  );
  return res.lastInsertRowId;
};

export const alternarEstadoCategoria = async (idCategoria, estadoActual) => {
  const db = await getDb();
  const nuevoEstado = estadoActual === 1 ? 0 : 1;
  await db.runAsync('UPDATE categoria SET estado = ? WHERE id_categoria = ?', [nuevoEstado, idCategoria]);
};

export const listarHabilidadesAdmin = async () => {
  const db = await getDb();
  return await db.getAllAsync(
    `SELECT h.id_habilidad, h.id_categoria, h.nombre, h.descripcion,
            c.nombre AS categoria_nombre, c.estado AS categoria_estado
     FROM habilidad h
     JOIN categoria c ON c.id_categoria = h.id_categoria
     ORDER BY c.nombre ASC, h.nombre ASC`
  );
};

export const existeHabilidadEnCategoria = async (idCategoria, nombre) => {
  const db = await getDb();
  const row = await db.getFirstAsync(
    `SELECT id_habilidad
     FROM habilidad
     WHERE id_categoria = ? AND LOWER(TRIM(nombre)) = LOWER(TRIM(?))`,
    [idCategoria, nombre]
  );
  return Boolean(row);
};

export const insertarHabilidad = async ({ idCategoria, nombre, descripcion }) => {
  const db = await getDb();
  const res = await db.runAsync(
    'INSERT INTO habilidad (id_categoria, nombre, descripcion) VALUES (?, ?, ?)',
    [idCategoria, nombre, descripcion || null]
  );
  return res.lastInsertRowId;
};

export const listarIntercambiosAdmin = async (filtro = 'En revisión') => {
  const db = await getDb();
  let where = '';
  if (filtro === 'En revisión') {
    where = "WHERE i.estado = 'EN_REVISION'";
  } else if (filtro === 'Pendientes') {
    where = "WHERE i.estado IN ('PROGRAMADO', 'IMPARTIDO')";
  } else if (filtro === 'Incompletos') {
    where = "WHERE i.estado IN ('EN_REVISION', 'CANCELADO')";
  }

  return await db.getAllAsync(
    `SELECT i.id_intercambio, i.estado, se.nombre AS servicio,
            cl.id_usuario AS id_cliente, cl.nombre AS cliente,
            ve.id_usuario AS id_vendedor, ve.nombre AS vendedor,
            so.horas AS creditos
     FROM intercambio i
     JOIN solicitud so ON so.id_solicitud = i.id_solicitud
     JOIN servicio se ON se.id_servicio = so.id_servicio
     JOIN usuario cl ON cl.id_usuario = so.id_usuario
     JOIN usuario ve ON ve.id_usuario = se.id_usuario
     ${where}
     ORDER BY i.id_intercambio DESC`
  );
};

export const resolverIntercambioAdmin = async ({ idIntercambio, accion, idAdmin }) => {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    const det = await db.getFirstAsync(
      `SELECT i.id_intercambio, so.id_usuario AS id_cliente, se.id_usuario AS id_vendedor, so.horas
       FROM intercambio i
       JOIN solicitud so ON so.id_solicitud = i.id_solicitud
       JOIN servicio se ON se.id_servicio = so.id_servicio
       WHERE i.id_intercambio = ? AND i.estado = 'EN_REVISION'`,
      [idIntercambio]
    );
    if (!det) throw new Error('El intercambio no existe o ya fue resuelto.');

    if (accion === 'PAGAR_VENDEDOR') {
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
         VALUES (?, ?, 'RESOLUCION_ADMIN_COBRO', 'Admin aprobó pago al vendedor')`,
        [idAdmin, idIntercambio]
      );
    } else {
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
         VALUES (?, ?, 'RESOLUCION_ADMIN_DEVOLUCION', 'Admin devolvió créditos al cliente')`,
        [idAdmin, idIntercambio]
      );
    }
  });
};