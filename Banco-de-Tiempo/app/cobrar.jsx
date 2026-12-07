import { CashOutServiceScreen } from '../database/screens/CashOutServiceScreen';
import { Redirect } from 'expo-router';
import { getCurrentUser } from '../database/session';

if (!getCurrentUser()) return <Redirect href="/" />;
export default function Cobrar() {
  return <CashOutServiceScreen />;
}
