import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View, type TextInputProps, type TextStyle } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useShort } from '../hooks/useShort';
import { tap } from '../services/haptics';
import { colors, fonts, gradients, radius, shadow, tones } from '../theme';
import { Line, type LineName } from './Icon';
import { EASE } from './Motion';
import { Press } from './Press';
import { Text } from './ui';

/** A green light that comes on around the field in use. */
function useFocusLight(error?: boolean) {
  const [focused, setFocused] = useState(false);
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withTiming(focused ? 1 : 0, { duration: 200, easing: EASE }));
  }, [focused, t]);
  const light = useAnimatedStyle(() => ({ borderColor: error ? colors.red : interpolateColor(t.value, [0, 1], [colors.field, '#6DBD57']), boxShadow: `0px 0px 0px ${4 * t.value}px rgba(142,210,122,0.26)` }));
  return { setFocused, light };
}

export function Field({ label, error, secret, search, ...input }: TextInputProps & { label: string; error?: string | null; secret?: boolean; /** The rounder field with a looking glass. */ search?: boolean }) {
  const [hidden, setHidden] = useState(true);
  const { setFocused, light } = useFocusLight(!!error);
  return (
    <View style={styles.flex}>
      <Text variant="small" style={styles.label}>{label}</Text>
      <Animated.View style={[styles.box, search ? styles.boxSearch : null, light]}>
        {search ? <View style={styles.glass}><Line name="search" size={19} color={colors.leafDark} width={2.6} /></View> : null}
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
          style={[styles.input, search ? styles.inputSearch : null, noWebOutline]}
        />
        {secret ? (
          <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'Show password' : 'Hide password'} hitSlop={8} onPress={() => setHidden(!hidden)} style={styles.eye}>
            <Line name="eye" color={hidden ? '#87938D' : colors.leafDark} />
          </Pressable>
        ) : null}
      </Animated.View>
      {error ? <Text variant="small" color={colors.red} style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const AnimatedInput = Animated.createAnimatedComponent(TextInput);

export function BigNumber({ label, value, onChange, decimal, autoFocus }: { label: string; value: string; onChange: (v: string) => void; decimal?: boolean; autoFocus?: boolean }) {
  const { setFocused, light } = useFocusLight();
  return (
    <View style={styles.flex}>
      <Text variant="small" style={[styles.label, styles.center]}>{label}</Text>
      <AnimatedInput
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
        style={[styles.big, noWebOutline, light]}
      />
    </View>
  );
}

export interface Option<T> {
  value: T;
  label: string;
}

/** A row of choices where one can be picked. The green pill slides to the new choice. */
export function Segmented<T extends string | boolean>({ label, options, value, onChange }: { label: string; options: readonly Option<T>[]; value: T | null; onChange: (v: T) => void }) {
  const at = options.findIndex((o) => o.value === value);
  const [width, setWidth] = useState(0);
  const cell = Math.max(0, (width - SEGMENT_PAD * 2) / options.length);
  const x = useSharedValue(Math.max(at, 0));
  const seen = useSharedValue(at < 0 ? 0 : 1);
  const before = useRef(at);
  useEffect(() => {
    // The first choice fades in where it is. Later ones slide.
    if (before.current < 0) x.set(Math.max(at, 0));
    else x.set(withSpring(Math.max(at, 0), { duration: 420, dampingRatio: 0.78 }));
    seen.set(withTiming(at < 0 ? 0 : 1, { duration: 200 }));
    before.current = at;
  }, [at, x, seen]);
  const thumb = useAnimatedStyle(() => ({ width: cell, opacity: seen.value, transform: [{ translateX: x.value * cell }, { scale: 0.92 + 0.08 * seen.value }] }), [cell]);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={styles.segments}>
      <Animated.View pointerEvents="none" style={[styles.thumb, thumb]}>
        <LinearGradient colors={gradients.leaf} style={styles.thumbFill} />
      </Animated.View>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Press key={String(o.value)} accessibilityRole="radio" aria-checked={on} onPress={() => onChange(o.value)} style={styles.segment}>
            <Text style={styles.segmentText} color={on ? colors.onLeaf : colors.soft} center>{o.label}</Text>
          </Press>
        );
      })}
    </View>
  );
}

const TRACK = 72;
const KNOB = 30;

/** A sliding switch with the word inside the track. */
export function Toggle({ label, value, onChange, on = 'ON', off = 'OFF', disabled }: { label: string; value: boolean; onChange: (v: boolean) => void; on?: string; off?: string; disabled?: boolean }) {
  const x = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    x.value = withSpring(value ? 1 : 0, { duration: 260, dampingRatio: 0.9 });
  }, [value, x]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * (TRACK - KNOB - 8) }] }));
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(x.value, [0, 1], ['#DCE5E1', '#96D783']) }));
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
      style={disabled ? styles.dim : null}
    >
      <Animated.View style={[styles.toggle, track]}>
        <Text variant="small" maxFontSizeMultiplier={1.1} style={[styles.toggleWord, value ? styles.wordLeft : styles.wordRight]} color={value ? colors.onLeaf : colors.soft}>{value ? on : off}</Text>
        <Animated.View style={[styles.knob, knob]} />
      </Animated.View>
    </Pressable>
  );
}

/** The frame around the answers to one question. */
export const Answers = ({ children }: { children: ReactNode }) => <View style={styles.answers}>{children}</View>;

/** Long enough to see the answer fill with colour before the next question comes. */
const SEE_ANSWER = 230;

/** An answer to a question that is read aloud. It fills with colour under the finger, then the next question comes. */
export function AnswerButton({ title, sub, icon, danger, selected, onPress }: { title: string; sub?: string; icon: LineName; danger?: boolean; selected?: boolean; onPress: () => void }) {
  const [picked, setPicked] = useState(false);
  const short = useShort();
  const on = picked || !!selected;
  const t = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    t.set(withTiming(on ? 1 : 0, { duration: 190, easing: EASE }));
  }, [on, t]);
  // Going back in that short time takes the answer away.
  const answer = useRef(onPress);
  useEffect(() => {
    answer.current = onPress;
  });
  useEffect(() => {
    if (!picked) return;
    const timer = setTimeout(() => {
      setPicked(false);
      answer.current();
    }, SEE_ANSWER);
    return () => clearTimeout(timer);
  }, [picked]);
  const fill = useAnimatedStyle(() => ({ opacity: t.value }));
  const ink = on ? (danger ? '#FFFFFF' : colors.onLeaf) : colors.ink;
  return (
    <Press accessibilityRole="button" disabled={picked} onPress={() => setPicked(true)} ripple={danger ? 'rgba(221,74,64,0.35)' : 'rgba(142,210,122,0.5)'} round={radius.inner} style={[styles.answer, short ? styles.answerShort : null, danger ? styles.answerDanger : null]}>
      <Animated.View pointerEvents="none" style={[styles.answerFill, fill]}><LinearGradient colors={danger ? gradients.red : gradients.leaf} style={StyleSheet.absoluteFill} /></Animated.View>
      <View style={[styles.answerIcon, short ? styles.answerIconShort : null, danger ? styles.answerIconDanger : null, on ? styles.answerIconOn : null]}><Line name={icon} size={20} color={danger ? colors.red : colors.leafDark} width={2.6} /></View>
      <Text variant="section" color={ink} style={styles.answerText}>{title}</Text>
      {sub ? <Text variant="small" color={on ? ink : colors.soft} style={styles.answerSub}>{sub}</Text> : null}
    </Press>
  );
}

function Pick({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const t = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    t.set(withTiming(on ? 1 : 0, { duration: 220, easing: EASE }));
  }, [on, t]);
  const cell = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.value, [0, 1], ['#FFFFFF', '#E6F6DF']), borderColor: interpolateColor(t.value, [0, 1], ['#FFFFFF', '#8ED27A']) }));
  const mark = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.value, [0, 1], ['#EDF3F0', '#8ED27A']), transform: [{ scale: 0.9 + 0.1 * t.value }] }));
  return (
    <Press accessibilityRole="radio" aria-checked={on} onPress={onPress} ripple={tones.green.bg} round={radius.inner} shrink={0.98}>
      <Animated.View style={[styles.pick, cell]}>
        <Text variant="strong" style={styles.flex}>{label}</Text>
        <Animated.View style={[styles.mark, mark]}>{on ? <Line name="check" size={15} color={colors.onLeaf} width={3} /> : null}</Animated.View>
      </Animated.View>
    </Press>
  );
}

/** A list where one line can be picked. */
export function PickList<T extends string>({ options, value, onChange }: { options: readonly Option<T>[]; value: T | null; onChange: (v: T) => void }) {
  return <View accessibilityRole="radiogroup" style={styles.picks}>{options.map((o) => <Pick key={o.value} label={o.label} on={o.value === value} onPress={() => onChange(o.value)} />)}</View>;
}

function PinDot({ on, error }: { on: boolean; error?: boolean }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(on ? withSequence(withTiming(1.35, { duration: 90 }), withSpring(1, { duration: 300, dampingRatio: 0.5 })) : withTiming(0, { duration: 140 }));
  }, [on, t]);
  const dot = useAnimatedStyle(() => ({ transform: [{ scale: t.value }] }));
  return <View style={[styles.dot, error ? styles.dotError : null]}><Animated.View style={[styles.dotOn, dot]} /></View>;
}

/** Four round dots for a PIN. They shake when the PIN is wrong. */
export function PinDots({ filled, length = 4, error }: { filled: number; length?: number; error?: boolean }) {
  const x = useSharedValue(0);
  useEffect(() => {
    if (error) x.set(withSequence(...[-9, 9, -6, 6, -3, 0].map((v) => withTiming(v, { duration: 55 }))));
  }, [error, x]);
  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <Animated.View accessibilityLabel={`${filled} of ${length} numbers entered`} style={[styles.dots, shake]}>
      {Array.from({ length }, (_, i) => <PinDot key={i} on={i < filled} error={error} />)}
    </Animated.View>
  );
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function Keypad({ onKey, onDelete, onFinger, disabled }: { onKey: (digit: string) => void; onDelete: () => void; onFinger?: () => void; disabled?: boolean }) {
  const key = (k: string) => (
    <Press key={k} accessibilityRole="button" accessibilityLabel={k} disabled={disabled} onPress={() => onKey(k)} shrink={0.93} ripple="rgba(142,210,122,0.5)" round={32} style={[styles.key, styles.keyFace, disabled ? styles.dim : null]}>
      <Text variant="number" style={styles.keyText}>{k}</Text>
    </Press>
  );
  return (
    <View style={styles.pad}>
      {KEYS.map(key)}
      {onFinger ? (
        <Press accessibilityRole="button" accessibilityLabel="Use fingerprint or face" onPress={onFinger} style={styles.key}>
          <Line name="finger" size={30} color={colors.leafDark} />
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

const SEGMENT_PAD = 5;

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  dim: { opacity: 0.5 },
  label: { fontFamily: fonts.medium, paddingHorizontal: 5, paddingBottom: 6 },
  error: { paddingHorizontal: 4, paddingTop: 5 },
  box: { minHeight: 56, borderRadius: radius.field, borderWidth: 1.5, borderColor: colors.field, backgroundColor: '#FBFDFC', flexDirection: 'row', alignItems: 'center' },
  boxSearch: { minHeight: 60, borderRadius: 30, backgroundColor: colors.white },
  glass: { width: 44, height: 44, borderRadius: 22, marginLeft: 6, backgroundColor: colors.leafSoft, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minWidth: 0, minHeight: 52, paddingHorizontal: 16, paddingVertical: 0, fontFamily: fonts.medium, fontSize: 16.5, color: colors.ink },
  inputSearch: { paddingLeft: 12 },
  eye: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  big: { height: 94, width: '100%', borderWidth: 1.5, borderColor: colors.field, borderRadius: 26, backgroundColor: '#FBFDFC', textAlign: 'center', fontFamily: fonts.headBold, fontSize: 46, letterSpacing: -0.5, color: colors.ink, padding: 0 },
  segments: { flexDirection: 'row', padding: SEGMENT_PAD, borderRadius: 29, backgroundColor: colors.track },
  segment: { flex: 1, minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  segmentText: { fontFamily: fonts.semi, fontSize: 14.5, lineHeight: 18 },
  thumb: { position: 'absolute', left: SEGMENT_PAD, top: SEGMENT_PAD, bottom: SEGMENT_PAD, borderRadius: 24, boxShadow: '0px 4px 12px rgba(108,186,88,0.3)' },
  thumbFill: { ...StyleSheet.absoluteFill, borderRadius: 24, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.55)' },
  toggle: { width: TRACK, height: KNOB + 8, borderRadius: 20, justifyContent: 'center' },
  toggleWord: { position: 'absolute', fontFamily: fonts.semi, fontSize: 11.5, lineHeight: 15 },
  wordLeft: { left: 10 },
  wordRight: { right: 10 },
  knob: { position: 'absolute', left: 4, width: KNOB, height: KNOB, borderRadius: KNOB / 2, backgroundColor: '#FFFFFF', boxShadow: '0px 2px 6px rgba(20,45,34,0.22)' },
  answers: { gap: 6, padding: 6, borderRadius: radius.card, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.9)', backgroundColor: 'rgba(255,255,255,0.5)', ...shadow },
  answer: { minHeight: 62, borderRadius: radius.inner, paddingLeft: 9, paddingRight: 18, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.inner },
  answerShort: { minHeight: 52, paddingVertical: 5, paddingLeft: 7 },
  answerDanger: { backgroundColor: '#FFF6F5' },
  answerFill: { ...StyleSheet.absoluteFill, borderRadius: radius.inner, overflow: 'hidden' },
  answerIcon: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.leafSoft },
  answerIconShort: { width: 40, height: 40, borderRadius: 14 },
  answerIconDanger: { backgroundColor: tones.red.bg },
  answerIconOn: { backgroundColor: '#FFFFFF' },
  answerText: { flex: 1, minWidth: 0, fontSize: 18, lineHeight: 24 },
  answerSub: { fontSize: 15, lineHeight: 20 },
  picks: { gap: 6 },
  pick: { minHeight: 56, borderRadius: radius.inner, borderWidth: 1.5, paddingLeft: 16, paddingRight: 13, flexDirection: 'row', alignItems: 'center', gap: 12 },
  mark: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 18, paddingVertical: 10 },
  dot: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#BFD0C6', overflow: 'visible' },
  dotOn: { position: 'absolute', left: -1.5, top: -1.5, width: 20, height: 20, borderRadius: 10, backgroundColor: '#5DB14B' },
  dotError: { borderColor: colors.red, backgroundColor: tones.red.bg },
  pad: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, width: 318, maxWidth: '100%', alignSelf: 'center' },
  key: { width: 98, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  keyFace: { backgroundColor: 'rgba(255,255,255,0.88)', borderWidth: 1, borderColor: colors.white, ...shadow },
  keyText: { fontSize: 24, lineHeight: 30 },
});
