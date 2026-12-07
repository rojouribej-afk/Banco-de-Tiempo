import {
  correoUsadoPorOtroUsuario,
  guardarPerfilUsuario,
  obtenerPerfilUsuario,
} from '../repositories/profileRepository';
import { requireCurrentUser, setCurrentUser } from '../database/session';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const obtenerPerfilActual = async () => {
  const user = requireCurrentUser();
  const perfil = await obtenerPerfilUsuario(user.id_usuario);
  if (!perfil) throw new Error('No se encontró el perfil del usuario.');
  return perfil;
};

export const actualizarPerfilActual = async ({
  nombre,
  correo,
  telefono,
  biografia,
  habilidadesIds,
}) => {
  const user = requireCurrentUser();
  const nombreNormalizado = nombre?.trim() || '';
  const correoNormalizado = correo?.trim().toLowerCase() || '';

  if (nombreNormalizado.length < 2) {
    return { ok: false, error: 'El nombre debe tener al menos 2 caracteres.' };
  }
  if (!EMAIL_REGEX.test(correoNormalizado)) {
    return { ok: false, error: 'Ingresa un correo electrónico válido.' };
  }
  if (await correoUsadoPorOtroUsuario(correoNormalizado, user.id_usuario)) {
    return { ok: false, error: 'Ese correo ya está asociado a otra cuenta.' };
  }
  if (!Array.isArray(habilidadesIds)) {
    return { ok: false, error: 'No se pudieron validar las habilidades seleccionadas.' };
  }

  const perfil = await guardarPerfilUsuario({
    idUsuario: user.id_usuario,
    nombre: nombreNormalizado,
    correo: correoNormalizado,
    telefono: telefono?.trim() || null,
    biografia: biografia?.trim() || null,
    habilidadesIds: [...new Set(habilidadesIds.map(Number).filter(Number.isInteger))],
  });

  setCurrentUser({ ...user, ...perfil.usuario });
  return { ok: true, perfil };
};