import { PayServiceScreen } from '../database/screens/PayServiceScreen';
import { Redirect } from 'expo-router';
import { getCurrentUser } from '../database/session';

if (!getCurrentUser()) return <Redirect href="/" />;
export default function Pagar() {
  return <PayServiceScreen />;
}
