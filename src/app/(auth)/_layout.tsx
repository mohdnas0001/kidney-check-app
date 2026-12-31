import { Stack } from 'expo-router';
import { GLIDE } from '../../components/transitions';

export const unstable_settings = { anchor: 'sign-in' };

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false, ...GLIDE }} />;
}
