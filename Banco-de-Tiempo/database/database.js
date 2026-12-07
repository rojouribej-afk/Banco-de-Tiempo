import * as SQLite from 'expo-sqlite';
import { hashPassword, isHashedPassword } from './security';

let dbPromise = null;

const SCHEMA_SQL = `
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS rol (
    id_rol INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS usuario (
    id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
    id_rol INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL UNIQUE,
    telefono TEXT NULL,
    biografia TEXT NULL,
    contrasena TEXT NOT NULL,
    estado INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (id_rol) REFERENCES rol (id_rol)
  );

  CREATE TABLE IF NOT EXISTS categoria (
    id_categoria INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    tipo TEXT NOT NULL CHECK (tipo IN ('Técnica', 'Blanda')),
    estado INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS habilidad (
    id_habilidad INTEGER PRIMARY KEY AUTOINCREMENT,
    id_categoria INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    descripcion TEXT NULL,
    UNIQUE (id_categoria, nombre),
    FOREIGN KEY (id_categoria) REFERENCES categoria (id_categoria)
  );

  CREATE TABLE IF NOT EXISTS usuario_habilidad (
    id_usuario INTEGER NOT NULL,
    id_habilidad INTEGER NOT NULL,
    PRIMARY KEY (id_usuario, id_habilidad),
    FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario) ON DELETE CASCADE,
    FOREIGN KEY (id_habilidad) REFERENCES habilidad (id_habilidad)
  );

  CREATE TABLE IF NOT EXISTS servicio (
    id_servicio INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL,
    id_categoria INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    descripcion TEXT NULL,
    horas REAL NOT NULL CHECK (horas > 0),
    modalidad TEXT NOT NULL CHECK (modalidad IN ('Presencial', 'Virtual', 'Mixta')),
    disponibilidad TEXT NULL,
    estado TEXT NOT NULL DEFAULT 'ACTIVO' CHECK (estado IN ('ACTIVO', 'PAUSADO', 'INACTIVO')),
    fecha_publicacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
    FOREIGN KEY (id_categoria) REFERENCES categoria (id_categoria)
  );

  CREATE TABLE IF NOT EXISTS solicitud (
    id_solicitud INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL,
    id_servicio INTEGER NOT NULL,
    fecha_solicitud DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_programada DATETIME NOT NULL,
    horas REAL NOT NULL CHECK (horas > 0),
    mensaje TEXT NULL,
    estado TEXT NOT NULL DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'CANCELADA')),
    FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
    FOREIGN KEY (id_servicio) REFERENCES servicio (id_servicio)
  );

  CREATE TABLE IF NOT EXISTS intercambio (
    id_intercambio INTEGER PRIMARY KEY AUTOINCREMENT,
    id_solicitud INTEGER NOT NULL UNIQUE,
    horas_realizadas REAL NULL,
    fecha_impartido DATETIME NULL,
    fecha_cierre DATETIME NULL,
    estado TEXT NOT NULL DEFAULT 'PROGRAMADO' CHECK (estado IN ('PROGRAMADO', 'IMPARTIDO', 'COMPLETADO', 'EN_REVISION', 'CANCELADO')),
    FOREIGN KEY (id_solicitud) REFERENCES solicitud (id_solicitud)
  );

  CREATE TABLE IF NOT EXISTS movimiento_credito (
    id_movimiento INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL,
    id_intercambio INTEGER NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('BIENVENIDA', 'RETENCION', 'COBRO', 'DEVOLUCION')),
    cantidad REAL NOT NULL CHECK (cantidad <> 0),
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
    FOREIGN KEY (id_intercambio) REFERENCES intercambio (id_intercambio)
  );

  CREATE TABLE IF NOT EXISTS calificacion (
    id_calificacion INTEGER PRIMARY KEY AUTOINCREMENT,
    id_intercambio INTEGER NOT NULL UNIQUE,
    id_usuario INTEGER NOT NULL,
    estrellas INTEGER NOT NULL CHECK (estrellas BETWEEN 1 AND 5),
    comentario TEXT NULL,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_intercambio) REFERENCES intercambio (id_intercambio),
    FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario)
  );

  CREATE TABLE IF NOT EXISTS favorito (
    id_favorito INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL,
    id_servicio INTEGER NOT NULL,
    fecha_agregado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (id_usuario, id_servicio),
    FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario) ON DELETE CASCADE,
    FOREIGN KEY (id_servicio) REFERENCES servicio (id_servicio)
  );

  CREATE TABLE IF NOT EXISTS historial (
    id_historial INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL,
    id_intercambio INTEGER NULL,
    accion TEXT NOT NULL,
    detalle TEXT NULL,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
    FOREIGN KEY (id_intercambio) REFERENCES intercambio (id_intercambio)
  );

  CREATE INDEX IF NOT EXISTS idx_servicio_estado ON servicio (estado);
  CREATE INDEX IF NOT EXISTS idx_solicitud_estado ON solicitud (estado);
  CREATE INDEX IF NOT EXISTS idx_mc_usuario ON movimiento_credito (id_usuario);
`;

const SEED_USUARIOS = [
  [2, 'Administrador General', 'admin@bancotiempo.mx', '4421000000', 'Admin2026!', 1],
  [1, 'Mariana López Cruz',    'mariana@correo.mx',    '4421000001', 'Mariana2026', 1],
  [1, 'Carlos Pérez Soto',     'carlos@correo.mx',     '4421000002', 'Carlos2026!', 1],
  [1, 'Luis Hernández Vega',   'luis@correo.mx',       '4421000003', 'Luis2026!!', 1],
  [1, 'Ana Torres Rivas',      'ana@correo.mx',        '4421000004', 'Ana2026!!!', 1],
  [1, 'Usuario Inactivo',      'inactivo@correo.mx',   null,         'Inactivo2026', 0],
];

const SEED_REST_SQL = `
  INSERT INTO categoria (nombre, tipo, estado) VALUES
    ('Programación', 'Técnica', 1),
    ('Idiomas', 'Técnica', 1),
    ('Diseño', 'Técnica', 1),
    ('Comunicación', 'Blanda', 1),
    ('Liderazgo y trabajo en equipo', 'Blanda', 1),
    ('Cocina', 'Técnica', 0);

  INSERT INTO habilidad (id_categoria, nombre, descripcion) VALUES
    (1, 'Python', 'Programación en Python'),
    (1, 'Desarrollo web', 'HTML, CSS y JavaScript'),
    (2, 'Inglés conversacional', NULL),
    (2, 'Francés básico', NULL),
    (3, 'Diseño gráfico', 'Logotipos y presentaciones'),
    (4, 'Hablar en público', NULL),
    (5, 'Gestión de equipos', NULL);

  INSERT INTO usuario_habilidad (id_usuario, id_habilidad) VALUES
    (2, 1), (2, 2), (3, 3), (3, 6), (4, 5), (4, 4), (5, 7), (5, 6);

  INSERT INTO servicio (id_usuario, id_categoria, nombre, descripcion, horas, modalidad, disponibilidad, estado, fecha_publicacion) VALUES
    (2, 1, 'Asesoría de Python para principiantes', 'Resolución de dudas y prácticas guiadas.', 2, 'Virtual', 'Lunes a viernes 17:00-20:00', 'ACTIVO', '2026-10-10 09:00:00'),
    (3, 2, 'Conversación en inglés', 'Práctica oral con retroalimentación.', 1, 'Virtual', 'Sábados 10:00-14:00', 'ACTIVO', '2026-10-12 10:00:00'),
    (4, 3, 'Diseño de logotipo', 'Propuesta de logotipo para tu proyecto.', 3, 'Presencial', 'Fines de semana', 'ACTIVO', '2026-10-15 11:30:00'),
    (5, 4, 'Taller de oratoria', 'Técnicas para hablar en público.', 2, 'Mixta', 'Martes y jueves por la tarde', 'ACTIVO', '2026-10-18 16:00:00'),
    (3, 4, 'Preparación para entrevistas', 'Simulacro de entrevista laboral.', 1, 'Virtual', 'Previa cita', 'PAUSADO', '2026-10-20 12:00:00');

  INSERT INTO solicitud (id_usuario, id_servicio, fecha_solicitud, fecha_programada, horas, mensaje, estado) VALUES
    (3, 1, '2026-10-25 10:00:00', '2026-10-28 18:00:00', 2, 'Quiero aprender lo básico de Python.', 'ACEPTADA'),
    (2, 2, '2026-10-30 09:30:00', '2026-11-01 10:00:00', 1, 'Practicar para una entrevista.', 'ACEPTADA'),
    (4, 2, '2026-11-02 12:00:00', '2026-11-12 10:00:00', 1, 'Quiero mejorar mi pronunciación.', 'ACEPTADA'),
    (2, 4, '2026-11-04 15:00:00', '2026-11-12 17:00:00', 2, NULL, 'PENDIENTE'),
    (2, 3, '2026-11-05 08:00:00', '2026-11-09 09:00:00', 3, 'Logotipo para mi portafolio.', 'RECHAZADA'),
    (3, 4, '2026-11-06 19:00:00', '2026-11-10 17:00:00', 2, 'Mejorar mi exposición.', 'CANCELADA'),
    (5, 1, '2026-10-20 10:00:00', '2026-10-22 18:00:00', 2, 'Revisión de un script.', 'ACEPTADA');

  INSERT INTO intercambio (id_solicitud, horas_realizadas, fecha_impartido, fecha_cierre, estado) VALUES
    (1, 2, '2026-10-28 20:00:00', '2026-10-29 09:00:00', 'COMPLETADO'),
    (2, 1, '2026-11-01 11:00:00', NULL, 'IMPARTIDO'),
    (3, NULL, NULL, NULL, 'PROGRAMADO'),
    (7, 2, '2026-10-22 20:00:00', NULL, 'EN_REVISION');

  INSERT INTO movimiento_credito (id_usuario, id_intercambio, tipo, cantidad, fecha) VALUES
    (2, NULL, 'BIENVENIDA', 2, '2026-10-01 08:00:00'),
    (3, NULL, 'BIENVENIDA', 2, '2026-10-01 08:10:00'),
    (4, NULL, 'BIENVENIDA', 2, '2026-10-01 08:20:00'),
    (5, NULL, 'BIENVENIDA', 2, '2026-10-01 08:30:00'),
    (3, 1, 'RETENCION', -2, '2026-10-26 09:00:00'),
    (2, 1, 'COBRO', 2, '2026-10-29 09:00:00'),
    (2, 2, 'RETENCION', -1, '2026-10-31 09:00:00'),
    (4, 3, 'RETENCION', -1, '2026-11-03 09:00:00'),
    (5, 4, 'RETENCION', -2, '2026-10-21 09:00:00');

  INSERT INTO calificacion (id_intercambio, id_usuario, estrellas, comentario, fecha) VALUES
    (1, 3, 5, 'Excelente explicación, muy paciente.', '2026-10-29 10:00:00');

  INSERT INTO favorito (id_usuario, id_servicio, fecha_agregado) VALUES
    (3, 3, '2026-10-22 18:00:00'),
    (2, 4, '2026-10-30 08:00:00'),
    (4, 1, '2026-11-01 20:00:00');

  INSERT INTO historial (id_usuario, id_intercambio, accion, detalle, fecha) VALUES
    (3, 1, 'SOLICITUD_ACEPTADA', 'Solicitud 1 aceptada por el vendedor', '2026-10-26 09:00:00'),
    (2, 1, 'SERVICIO_IMPARTIDO', 'Servicio de Python marcado como impartido', '2026-10-28 20:00:00'),
    (3, 1, 'SERVICIO_PAGADO', 'Intercambio 1 completado', '2026-10-29 09:00:00'),
    (3, 1, 'SERVICIO_CALIFICADO', '5 estrellas', '2026-10-29 10:00:00');
`;

export const inicializarBD = async () => {
  const db = await SQLite.openDatabaseAsync('banco_tiempo.db');
  await db.execAsync(SCHEMA_SQL);

  const columnasUsuario = await db.getAllAsync('PRAGMA table_info(usuario)');
  if (!columnasUsuario.some((columna) => columna.name === 'biografia')) {
    await db.execAsync('ALTER TABLE usuario ADD COLUMN biografia TEXT NULL');
  }

  const row = await db.getFirstAsync('SELECT COUNT(*) AS total FROM rol');
  if (!row || row.total === 0) {
    await db.execAsync("INSERT INTO rol (nombre) VALUES ('Cliente/Vendedor'), ('Administrador');");
    for (const [idRol, nombre, correo, telefono, pass, estado] of SEED_USUARIOS) {
      const hashed = await hashPassword(pass);
      await db.runAsync(
        'INSERT INTO usuario (id_rol, nombre, correo, telefono, contrasena, estado) VALUES (?, ?, ?, ?, ?, ?)',
        [idRol, nombre, correo, telefono, hashed, estado]
      );
    }
    await db.execAsync(SEED_REST_SQL);
  } else {
    const usuarios = await db.getAllAsync('SELECT id_usuario, contrasena FROM usuario');
    for (const u of usuarios) {
      if (u.contrasena && !isHashedPassword(u.contrasena)) {
        const hashed = await hashPassword(u.contrasena);
        await db.runAsync('UPDATE usuario SET contrasena = ? WHERE id_usuario = ?', [hashed, u.id_usuario]);
      }
    }
  }

  return db;
};

export const getDb = () => {
  if (!dbPromise) {
    dbPromise = inicializarBD().catch((error) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
};