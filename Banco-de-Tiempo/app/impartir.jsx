import { TeachServiceScreen } from '../database/screens/TeachServiceScreen';
import { Redirect } from 'expo-router';
import { getCurrentUser } from '../database/session';

if (!getCurrentUser()) return <Redirect href="/" />;
export default function Impartir() {
  return <TeachServiceScreen />;
}
x