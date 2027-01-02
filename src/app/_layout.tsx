import { GoogleSansFlex_400Regular } from '@expo-google-fonts/google-sans-flex/400Regular';
import { GoogleSansFlex_500Medium } from '@expo-google-fonts/google-sans-flex/500Medium';
import { GoogleSansFlex_600SemiBold } from '@expo-google-fonts/google-sans-flex/600SemiBold';
import { Unbounded_400Regular } from '@expo-google-fonts/unbounded/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Banners } from '../components/Banners';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Engine } from '../components/Engine';
import { LockScreen } from '../components/LockScreen';
import { useApp } from '../store';
import { colors } from '../theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, fontError] = useFonts({ GoogleSansFlex_400Regular, GoogleSansFlex_500Medium, GoogleSansFlex_600SemiBold, Unbounded_400Regular });
  const hydrated = useApp((s) => s.hydrated);
  const signedIn = useApp((s) => s.user !== null);
  const hasPin = useApp((s) => s.hasPin);
  const locked = useApp((s) => s.locked);
  const ready = hydrated && (loaded || fontError !== null);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: colors.bg } }}>
          <Stack.Screen name="index" />
          <Stack.Protected guard={!signedIn} redirectTo={hasPin ? '(app)' : 'create-pin'}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
          <Stack.Protected guard={signedIn && !hasPin} redirectTo={signedIn ? '(app)' : '(auth)'}>
            <Stack.Screen name="create-pin" />
          </Stack.Protected>
          <Stack.Protected guard={signedIn && hasPin} redirectTo={signedIn ? 'create-pin' : '(auth)'}>
            <Stack.Screen name="(app)" />
          </Stack.Protected>
        </Stack>
        {signedIn && hasPin ? <Engine /> : null}
        {locked ? <LockScreen /> : <Banners />}
        <ConfirmDialog />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
