import { Redirect } from 'expo-router';
import { AdminCategoriesScreen } from '../database/screens/AdminCategoriesScreen';
import { getCurrentUser } from '../database/session';

export default function AdminCategorias() {
  const user = getCurrentUser();
  if (!user) return <Redirect href="/" />;
  if (user.rol_nombre !== 'Administrador') return <Redirect href="/(tabs)" />;
  return <AdminCategoriesScreen />;
}