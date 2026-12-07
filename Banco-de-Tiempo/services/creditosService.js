import { listarMovimientosUsuario, obtenerResumenCreditos } from '../repositories/creditosRepository';
import { procesarCobrosAutomaticos72h } from '../repositories/intercambiosRepository';
import { requireCurrentUser } from '../database/session';

export const obtenerEstadoCreditos = async () => {
  const user = requireCurrentUser();
  await procesarCobrosAutomaticos72h();
  const resumen = await obtenerResumenCreditos(user.id_usuario);
  const movimientos = await listarMovimientosUsuario(user.id_usuario);
  return { resumen, movimientos };
};