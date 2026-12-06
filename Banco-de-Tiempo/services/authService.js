import {
  buscarUsuarioPorCorreo,
  buscarUsuarioPorId,
  insertarUsuarioConBienvenida,
  listarHabilidades,
  obtenerProximoIntercambioUsuario,
  obtenerResumenInicioUsuario,
} from '../repositories/authRepository';
import { getCurrentUser, setCurrentUser } from '../database/session';

export const iniciarSesion = async (correo, contrasena) => {
  if (!correo || correo.trim() === '') {
    return { ok: false, error: 'Ingresa tu correo electrónico.' };
  }
  if (!contrasena || contrasena.trim() === '') {
    return { ok: false, error: 'Ingresa tu contraseña.' };
  }

  const usuario = await buscarUsuarioPorCorreo(correo);
  if (!usuario) {
    return { ok: false, error: 'No existe una cuenta con ese correo.' };
  }
  if (usuario.estado !== 1) {
    return { ok: false, error: 'Tu cuenta se encuentra inactiva o suspendida.' };
  }
  if (usuario.contrasena !== contrasena) {
    return { ok: false, error: 'Contraseña incorrecta.' };
  }

  setCurrentUser(usuario);
  return { ok: true, usuario };
};

export const registrarUsuario = async ({ nombre, correo, telefono, contrasena, habilidadesIds }) => {
  if (!nombre || nombre.trim().length < 2) {
    return { ok: false, error: 'El nombre debe tener al menos 2 caracteres.' };
  }
  if (!correo || !correo.includes('@')) {
    return { ok: false, error: 'Ingresa un correo electrónico válido (RN-001).' };
  }
  if (!contrasena || contrasena.length < 8) {
    return { ok: false, error: 'La contraseña debe tener mínimo 8 caracteres (RN-002).' };
  }

  const existente = await buscarUsuarioPorCorreo(correo);
  if (existente) {
    return { ok: false, error: 'Este correo ya está registrado.' };
  }

  const usuario = await insertarUsuarioConBienvenida({
    nombre: nombre.trim(),
    correo: correo.trim().toLowerCase(),
    telefono: telefono ? telefono.trim() : null,
    contrasena,
    habilidadesIds,
  });

  setCurrentUser(usuario);
  return { ok: true, usuario };
};

export const obtenerCatalogoHabilidades = async () => {
  return await listarHabilidades();
};

export const obtenerDatosInicio = async () => {
  let user = getCurrentUser();
  if (!user) {
    // Respaldo para abrir directamente la pestaña de inicio en desarrollo
    user = await buscarUsuarioPorId(2);
    if (user) setCurrentUser(user);
  }
  if (!user) return null;

  const resumen = await obtenerResumenInicioUsuario(user.id_usuario);
  const proximo = await obtenerProximoIntercambioUsuario(user.id_usuario);
  return { usuario: user, resumen, proximo };
};
