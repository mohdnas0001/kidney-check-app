import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { askBiometrics } from '../services/biometrics';
import { confirm } from '../services/confirm';
import { success, urgent } from '../services/haptics';
import { checkPin } from '../services/secure';
import { askToSignInAgain } from '../services/session';
import { useApp } from '../store';
import { colors } from '../theme';
import { Brand } from './Brand';
import { Keypad, PinDots } from './form';
import { PIN_LENGTH } from './PinSetup';
import { Button, Note } from './ui';

const MAX_TRIES = 5;

/** Covers the whole app. The screens behind it stay as they were, so no typed answer is lost. */
export function LockScreen() {
  const insets = useSafeAreaInsets();
  const name = useApp((s) => s.user?.name.split(' ')[0]);
  const fingerprint = useApp((s) => s.settings.fingerprint);
  const tries = useApp((s) => s.pinTries);
  const { unlock, wrongPin } = useApp.getState();
  const [pin, setPin] = useState('');
  const [wrong, setWrong] = useState(false);

  const tryFinger = async () => {
    if (await askBiometrics()) {
      success();
      unlock();
    }
  };

  useEffect(() => {
    if (fingerprint) void tryFinger();
    // Asks once, when the lock screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const press = async (digit: string) => {
    if (pin.length >= PIN_LENGTH) return;
    const next = pin + digit;
    setPin(next);
    setWrong(false);
    if (next.length < PIN_LENGTH) return;
    if (await checkPin(next)) {
      success();
      unlock();
      return;
    }
    urgent();
    setWrong(true);
    setPin('');
    if (wrongPin() >= MAX_TRIES) await askToSignInAgain();
  };

  const forgot = () =>
    confirm('Forgot your PIN?', 'Sign in with your password to make a new PIN. The records on this phone stay safe.', 'Sign in again', () => void askToSignInAgain());

  const left = MAX_TRIES - tries;
  return (
    <Animated.View entering={FadeIn.duration(120)} exiting={FadeOut.duration(180)} style={styles.cover} accessibilityViewIsModal>
      <LinearGradient colors={[colors.bgTop, colors.bg, colors.bgBottom]} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }]}>
        <Brand title="Kidney check" sub={`Welcome back, ${name}. Enter your PIN.`} />
        <PinDots filled={pin.length} error={wrong} />
        <Keypad onKey={(d) => void press(d)} onDelete={() => setPin(pin.slice(0, -1))} onFinger={fingerprint ? () => void tryFinger() : undefined} />
        {wrong ? <Note tone="red">{`That PIN is not right. ${left} ${left === 1 ? 'try' : 'tries'} left before you must sign in again.`}</Note> : null}
        <View style={styles.grow} />
        <Button title="Forgot your PIN?" kind="clear" compact onPress={forgot} />
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFill, backgroundColor: colors.bg, zIndex: 20 },
  page: { flexGrow: 1, paddingHorizontal: 16, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' },
  grow: { flex: 1 },
});
