import { Stack } from 'expo-router';
import { GLIDE } from '../../components/transitions';
import { useApp } from '../../store';
import { firstScreen } from '../../store/firstScreen';
import { colors } from '../../theme';

export const unstable_settings = { anchor: '(tabs)' };

export default function AppLayout() {
  // The three main screens open only after the welcome, the place and the equipment check of today.
  const first = useApp((s) => firstScreen(s, Date.now()));
  return (
    <Stack screenOptions={{ headerShown: false, ...GLIDE, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Protected guard={first === '(tabs)'} redirectTo={first}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Screen name="emergency/[id]/index" options={{ animation: 'fade', gestureEnabled: false }} />
    </Stack>
  );
}
