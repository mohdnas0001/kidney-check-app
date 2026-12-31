import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View, type TextInputProps, type TextStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useShort } from '../hooks/useShort';
import { colors, fonts, shadow } from '../theme';
import { tap } from '../services/haptics';
import { Line, type LineName } from './Icon';
import { Press, Text } from './ui';

export function Field({ label, error, secret, ...input }: TextInputProps & { label: string; error?: string | null; secret?: boolean }) {
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.flex}>
      <Text variant="small" style={styles.label}>{label}</Text>
      <View style={[styles.box, focused ? styles.boxFocused : null, error ? styles.boxError : null]}>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor="#87938D"
          maxFontSizeMultiplier={1.3}
          {...input}
          secureTextEntry={secret && hidden}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          style={[styles.input, noWebOutline]}
        />
        {secret ? (
          <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'Show password' : 'Hide password'} hitSlop={8} onPress={() => setHidden(!hidden)} style={styles.eye}>
            <Line name="eye" color={hidden ? '#87938D' : colors.sageDark} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text variant="small" color={colors.red} style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export function BigNumber({ label, value, onChange, decimal, autoFocus }: { label: string; value: string; onChange: (v: string) => void; decimal?: boolean; autoFocus?: boolean }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.flex}>
      <Text variant="small" style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        inputMode={decimal ? 'decimal' : 'numeric'}
        value={value}
        autoFocus={autoFocus}
        maxLength={decimal ? 6 : 3}
        placeholder="–"
        placeholderTextColor="#BBC4C0"
        maxFontSizeMultiplier={1.1}
        onChangeText={(t) => onChange(decimal ? t.replace(',', '.').replace(/[^0-9.]/g, '') : t.replace(/\D/g, ''))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.big, focused ? styles.boxFocused : null, noWebOutline]}
      />
    </View>
  );
}

export interface Option<T> {
  value: T;
  label: string;
}

/** A row of choices where one can be picked. */
export function Segmented<T extends string | boolean>({ label, options, value, onChange }: { label: string; options: readonly Option<T>[]; value: T | null; onChange: (v: T) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.segments}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Press key={String(o.value)} accessibilityRole="radio" aria-checked={on} onPress={() => onChange(o.value)} style={[styles.segment, on ? styles.segmentOn : null]}>
            <Text style={styles.segmentText} color={on ? '#FFFFFF' : colors.ink} center>{o.label}</Text>
          </Press>
        );
      })}
    </View>
  );
}

const TRACK = 76;
const KNOB = 38;

/** The sliding switch from the reference designs, with the word inside the track. */
export function Toggle({ label, value, onChange, on = 'ON', off = 'OFF', disabled }: { label: string; value: boolean; onChange: (v: boolean) => void; on?: string; off?: string; disabled?: boolean }) {
  const x = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    x.value = withSpring(value ? 1 : 0, { duration: 260, dampingRatio: 0.9 });
  }, [value, x]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * (TRACK - KNOB - 6) }] }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      aria-checked={value} aria-disabled={!!disabled}
      disabled={disabled}
      hitSlop={6}
      onPress={() => {
        tap();
        onChange(!value);
      }}
      style={[styles.toggle, disabled ? styles.dim : null]}
    >
      <Text variant="small" style={[styles.toggleWord, value ? styles.wordLeft : styles.wordRight]} color={value ? colors.sageInk : colors.soft}>{value ? on : off}</Text>
      <Animated.View style={[styles.knob, { backgroundColor: value ? colors.sageDark : '#A9B4AF' }, knob]}>
        <View style={styles.grip}>{[0, 1, 2, 3, 4, 5].map((i) => <View key={i} style={styles.gripDot} />)}</View>
      </Animated.View>
    </Pressable>
  );
}

/** A large answer to a question that is read aloud: the Hausa word, and the English word beside it. */
export function AnswerButton({ title, sub, icon, danger, selected, onPress }: { title: string; sub?: string; icon: LineName; danger?: boolean; selected?: boolean; onPress: () => void }) {
  const strong = danger || selected;
  const short = useShort();
  return (
    <Press accessibilityRole="button" onPress={onPress} style={[styles.answer, short ? styles.answerShort : null, danger ? styles.answerDanger : selected ? styles.answerOn : null]}>
      <View style={[styles.answerIcon, short ? styles.answerIconShort : null, strong ? styles.answerIconStrong : null]}><Line name={icon} size={20} color={danger ? colors.redDeep : colors.sageDark} width={2.6} /></View>
      <Text variant="section" color={strong ? '#FFFFFF' : colors.ink} style={styles.answerText}>{title}</Text>
      {sub ? <Text variant="small" color={strong ? '#FFFFFF' : colors.soft} style={styles.answerSub}>{sub}</Text> : null}
    </Press>
  );
}

/** A list where one line can be picked. */
export function PickList<T extends string>({ options, value, onChange }: { options: readonly Option<T>[]; value: T | null; onChange: (v: T) => void }) {
  return (
    <View accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Press key={o.value} accessibilityRole="radio" aria-checked={on} onPress={() => onChange(o.value)} style={[styles.pick, on ? styles.pickOn : null]}>
            <View style={[styles.radio, on ? styles.radioOn : null]}>{on ? <Line name="check" size={14} color="#FFFFFF" width={3} /> : null}</View>
            <Text style={styles.flex} color={on ? colors.sageInk : colors.ink}>{o.label}</Text>
          </Press>
        );
      })}
    </View>
  );
}

/** Four round dots for a PIN. */
export function PinDots({ filled, length = 4, error }: { filled: number; length?: number; error?: boolean }) {
  return (
    <View accessibilityLabel={`${filled} of ${length} numbers entered`} style={styles.dots}>
      {Array.from({ length }, (_, i) => (
        <View key={i} style={[styles.dot, i < filled ? styles.dotOn : null, error ? styles.dotError : null]} />
      ))}
    </View>
  );
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function Keypad({ onKey, onDelete, onFinger, disabled }: { onKey: (digit: string) => void; onDelete: () => void; onFinger?: () => void; disabled?: boolean }) {
  const key = (k: string) => (
    <Press key={k} accessibilityRole="button" accessibilityLabel={k} disabled={disabled} onPress={() => onKey(k)} style={[styles.key, styles.keyFace, disabled ? styles.dim : null]}>
      <Text variant="number" style={styles.keyText}>{k}</Text>
    </Press>
  );
  return (
    <View style={styles.pad}>
      {KEYS.map(key)}
      {onFinger ? (
        <Press accessibilityRole="button" accessibilityLabel="Use fingerprint or face" onPress={onFinger} style={styles.key}>
          <Line name="finger" size={30} color={colors.sageDark} />
        </Press>
      ) : (
        <View style={styles.key} />
      )}
      {key('0')}
      <Press accessibilityRole="button" accessibilityLabel="Delete" onPress={onDelete} style={styles.key}>
        <Line name="del" size={26} color={colors.ink} />
      </Press>
    </View>
  );
}

/** Browsers draw their own black focus line. The fields here already show focus with a green ring. */
const noWebOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  dim: { opacity: 0.5 },
  label: { fontFamily: fonts.medium, paddingHorizontal: 4, paddingBottom: 5 },
  error: { paddingHorizontal: 4, paddingTop: 5 },
  box: { minHeight: 54, borderRadius: 17, borderWidth: 1.5, borderColor: colors.field, backgroundColor: colors.bgTop, flexDirection: 'row', alignItems: 'center' },
  boxFocused: { borderColor: colors.sageDark, backgroundColor: colors.white, boxShadow: '0px 0px 0px 3px rgba(44,106,80,0.16)' },
  boxError: { borderColor: colors.red },
  input: { flex: 1, minWidth: 0, minHeight: 50, paddingHorizontal: 14, paddingVertical: 0, fontFamily: fonts.medium, fontSize: 16, color: colors.ink },
  eye: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  big: { height: 92, width: '100%', borderWidth: 1.5, borderColor: colors.field, borderRadius: 24, backgroundColor: colors.bgTop, textAlign: 'center', fontFamily: fonts.headBold, fontSize: 46, letterSpacing: -0.5, color: colors.ink, padding: 0 },
  segments: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 22, backgroundColor: colors.track },
  segment: { flex: 1, minHeight: 48, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  segmentOn: { backgroundColor: colors.ink, ...shadow },
  segmentText: { fontFamily: fonts.semi, fontSize: 14.5, lineHeight: 18 },
  toggle: { width: TRACK, height: 36, borderRadius: 18, backgroundColor: colors.white, borderWidth: 1, borderColor: '#DDE3E0', justifyContent: 'center', ...shadow },
  toggleWord: { position: 'absolute', fontFamily: fonts.semi, fontSize: 11, lineHeight: 14 },
  wordLeft: { left: 8 },
  wordRight: { right: 8 },
  knob: { position: 'absolute', left: 2, width: KNOB, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 2px 6px rgba(43,46,45,0.25)' },
  grip: { width: 15, flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  gripDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.55)' },
  answer: { minHeight: 62, borderRadius: 31, paddingLeft: 9, paddingRight: 22, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.inner, borderWidth: 1, borderColor: '#E3E9E6', ...shadow },
  answerShort: { minHeight: 52, borderRadius: 26, paddingVertical: 6, paddingLeft: 7 },
  answerOn: { backgroundColor: colors.sageDark, borderColor: colors.sageDark },
  answerDanger: { backgroundColor: colors.red, borderColor: colors.red },
  answerIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.sageSoft },
  answerIconShort: { width: 38, height: 38, borderRadius: 19 },
  answerIconStrong: { backgroundColor: '#FFFFFF' },
  answerText: { flex: 1, minWidth: 0, fontSize: 18, lineHeight: 24 },
  answerSub: { fontSize: 15, lineHeight: 20 },
  pick: { minHeight: 52, borderRadius: 17, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  pickOn: { backgroundColor: colors.sageSoft },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#B4C1BB', alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: colors.sageDark, borderColor: colors.sageDark },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 18, paddingVertical: 10 },
  dot: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#BBC4C0' },
  dotOn: { backgroundColor: colors.ink },
  dotError: { backgroundColor: colors.red },
  pad: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, width: 318, maxWidth: '100%', alignSelf: 'center' },
  key: { width: 98, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  keyFace: { backgroundColor: colors.inner, borderWidth: 1, borderColor: colors.white, ...shadow },
  keyText: { fontSize: 24, lineHeight: 30 },
});
