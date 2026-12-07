import { Redirect } from 'expo-router';
import { RequestServiceScreen } from '../database/screens/RequestServiceScreen';
import { getCurrentUser } from '../database/session';

export default function PedirServicio() {
  if (!getCurrentUser()) return <Redirect href="/" />;
  return <RequestServiceScreen />;
}