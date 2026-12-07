import { RequestServiceScreen } from '../database/screens/RequestServiceScreen';
import { Redirect } from 'expo-router';
import { getCurrentUser } from '../database/session';

if (!getCurrentUser()) return <Redirect href="/" />;
export default function PedirServicio() {
  return <RequestServiceScreen />;
}
