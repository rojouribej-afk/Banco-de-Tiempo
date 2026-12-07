import {
  buscarUsuarioPorCorreo,
  insertarUsuarioConBienvenida,
  listarHabilidades,
  obtenerProximoIntercambioUsuario,
  obtenerResumenInicioUsuario,
} from '../repositories/authRepository';
import { procesarCobrosAutomaticos72h } from '../repositories/intercambiosRepository';
import { hashPassword } from '../database/security';
import { getCurrentUser, setCurrentUser } from '../database/session';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

  const hashIngresado = await hashPassword(contrasena);
  if (usuario.contrasena !== hashIngresado) {
    return { ok: false, error: 'Contraseña incorrecta.' };
  }

  setCurrentUser(usuario);
  return { ok: true, usuario };
};

export const registrarUsuario = async ({ nombre, correo, telefono, contrasena, habilidadesIds }) => {
  if (!nombre || nombre.trim().length < 2) {
    return { ok: false, error: 'El nombre debe tener al menos 2 caracteres.' };
  }
  const correoLimpio = (correo || '').trim().toLowerCase();
  if (!EMAIL_REGEX.test(correoLimpio)) {
    return { ok: false, error: 'Ingresa un correo electrónico válido (RN-001).' };
  }
  if (!contrasena || contrasena.length < 8) {
    return { ok: false, error: 'La contraseña debe tener mínimo 8 caracteres (RN-002).' };
  }

  const existente = await buscarUsuarioPorCorreo(correoLimpio);
  if (existente) {
    return { ok: false, error: 'Este correo ya está registrado.' };
  }

  const contrasenaHash = await hashPassword(contrasena);
  const usuario = await insertarUsuarioConBienvenida({
    nombre: nombre.trim(),
    correo: correoLimpio,
    telefono: telefono ? telefono.trim() : null,
    contrasena: contrasenaHash,
    habilidadesIds,
  });

  setCurrentUser(usuario);
  return { ok: true, usuario };
};

export const obtenerCatalogoHabilidades = async () => {
  return await listarHabilidades();
};

export const obtenerDatosInicio = async () => {
  const user = getCurrentUser();
  if (!user) return null;

  await procesarCobrosAutomaticos72h();
  const resumen = await obtenerResumenInicioUsuario(user.id_usuario);
  const proximo = await obtenerProximoIntercambioUsuario(user.id_usuario);
  return { usuario: user, resumen, proximo };
};