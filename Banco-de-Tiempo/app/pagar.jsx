import { Redirect } from 'expo-router';
import { PayServiceScreen } from '../database/screens/PayServiceScreen';
import { getCurrentUser } from '../database/session';

export default function Pagar() {
  if (!getCurrentUser()) return <Redirect href="/" />;
  return <PayServiceScreen />;
}