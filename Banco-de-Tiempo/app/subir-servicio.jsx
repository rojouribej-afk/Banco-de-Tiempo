import { UploadServiceScreen } from '../database/screens/UploadServiceScreen';
import { Redirect } from 'expo-router';
import { getCurrentUser } from '../database/session';

if (!getCurrentUser()) return <Redirect href="/" />;
export default function SubirServicio() {
  return <UploadServiceScreen />;
}
