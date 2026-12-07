import { Redirect } from 'expo-router';
import { CashOutServiceScreen } from '../database/screens/CashOutServiceScreen';
import { getCurrentUser } from '../database/session';

export default function Cobrar() {
  if (!getCurrentUser()) return <Redirect href="/" />;
  return <CashOutServiceScreen />;
}