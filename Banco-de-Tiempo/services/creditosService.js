import { listarMovimientosUsuario, obtenerResumenCreditos } from '../repositories/creditosRepository';
import { getCurrentUser } from '../database/session';

export const obtenerEstadoCreditos = async () => {
  const user = getCurrentUser();
  const idUsuario = user ? user.id_usuario : 2;
  const resumen = await obtenerResumenCreditos(idUsuario);
  const movimientos = await listarMovimientosUsuario(idUsuario);
  return { resumen, movimientos };
};
