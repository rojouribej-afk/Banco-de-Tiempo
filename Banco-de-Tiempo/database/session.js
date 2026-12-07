import { useSyncExternalStore } from 'react';

let usuarioActual = null;
const listeners = new Set();

const notify = () => {
  listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => usuarioActual;

export const getCurrentUser = () => usuarioActual;

export const setCurrentUser = (usuario) => {
  usuarioActual = usuario;
  notify();
};

export const clearCurrentUser = () => {
  usuarioActual = null;
  notify();
};

export const useSessionUser = () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

export const requireCurrentUser = () => {
  if (!usuarioActual) {
    throw new Error('Sesión no iniciada. Por favor inicia sesión.');
  }
  return usuarioActual;
};

export const requireAdminUser = () => {
  const user = requireCurrentUser();
  if (user.rol_nombre !== 'Administrador') {
    throw new Error('Acceso restringido solo para administradores.');
  }
  return user;
};