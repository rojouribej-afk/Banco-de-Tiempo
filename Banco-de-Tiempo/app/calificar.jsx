import { Redirect } from 'expo-router';
import { RateServiceScreen } from '../database/screens/RateServiceScreen';
import { getCurrentUser } from '../database/session';

export default function Calificar() {
  if (!getCurrentUser()) return <Redirect href="/" />;
  return <RateServiceScreen />;
}