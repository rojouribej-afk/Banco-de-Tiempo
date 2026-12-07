import { Redirect } from 'expo-router';
import { AdminEditUserScreen } from '../database/screens/AdminEditUserScreen';
import { getCurrentUser } from '../database/session';

export default function EditarUsuario() {
  const user = getCurrentUser();
  if (!user) return <Redirect href="/" />;
  if (user.rol_nombre !== 'Administrador') return <Redirect href="/(tabs)" />;
  return <AdminEditUserScreen />;
}