import { Stack } from 'expo-router';
import { colors } from '../../theme';

export const unstable_settings = { anchor: '(tabs)' };

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      <Stack.Screen name="emergency/[id]/index" options={{ animation: 'fade', gestureEnabled: false }} />
    </Stack>
  );
}
