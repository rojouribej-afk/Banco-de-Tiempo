import { RateServiceScreen } from '../database/screens/RateServiceScreen';
import { Redirect } from 'expo-router';
import { getCurrentUser } from '../database/session';

if (!getCurrentUser()) return <Redirect href="/" />;
export default function Calificar() {
  return <RateServiceScreen />;
}
