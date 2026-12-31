import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { colors, fonts, tabular } from '../theme';
import { Text } from './ui';

export const CODE_LENGTH = 6;

/** Six boxes with one hidden input behind them, so paste and SMS autofill work. */
export function CodeInput({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: boolean }) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  return (
    <Pressable accessible={false} onPress={() => input.current?.focus()} style={styles.row}>
      {Array.from({ length: CODE_LENGTH }, (_, i) => (
        <View key={i} style={[styles.box, focused && i === Math.min(value.length, CODE_LENGTH - 1) ? styles.now : null, error ? styles.error : null]}>
          <Text maxFontSizeMultiplier={1.1} style={styles.digit}>{value[i] ?? ''}</Text>
        </View>
      ))}
      <TextInput
        ref={input}
        accessibilityLabel="Code from the message"
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, CODE_LENGTH))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        autoFocus
        caretHidden
        style={styles.input}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  box: { flex: 1, height: 62, borderRadius: 18, borderWidth: 1, borderColor: colors.field, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  now: { borderColor: colors.leafDark, boxShadow: '0px 0px 0px 3px rgba(142,210,122,0.3)' },
  error: { borderColor: colors.red },
  digit: { fontFamily: fonts.head, fontSize: 26, lineHeight: 32, ...tabular },
  input: { ...StyleSheet.absoluteFill, opacity: 0.02, outlineWidth: 0 },
});
