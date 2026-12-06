// Sesión en memoria para compartir el usuario autenticado entre pantallas

let usuarioActual = null;

export const getCurrentUser = () => usuarioActual;

export const setCurrentUser = (usuario) => {
  usuarioActual = usuario;
};

export const clearCurrentUser = () => {
  usuarioActual = null;
};
