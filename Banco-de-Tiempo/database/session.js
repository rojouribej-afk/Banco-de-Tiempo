let usuarioActual = null;

export const getCurrentUser = () => usuarioActual;

export const setCurrentUser = (usuario) => {
  usuarioActual = usuario;
};

export const clearCurrentUser = () => {
  usuarioActual = null;
};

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