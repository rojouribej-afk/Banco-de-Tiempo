import { Redirect } from 'expo-router';
import { TeachServiceScreen } from '../database/screens/TeachServiceScreen';
import { getCurrentUser } from '../database/session';

export default function Impartir() {
  if (!getCurrentUser()) return <Redirect href="/" />;
  return <TeachServiceScreen />;
}