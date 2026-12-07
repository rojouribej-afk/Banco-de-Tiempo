import { Redirect } from 'expo-router';
import { UploadServiceScreen } from '../database/screens/UploadServiceScreen';
import { getCurrentUser } from '../database/session';

export default function SubirServicio() {
  if (!getCurrentUser()) return <Redirect href="/" />;
  return <UploadServiceScreen />;
}