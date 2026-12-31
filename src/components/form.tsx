import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View, type TextInputProps, type TextStyle } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useShort } from '../hooks/useShort';
import { tap } from '../services/haptics';
import { colors, fonts, radius, ripples, tones } from '../theme';
import { Line, type LineName } from './Icon';
import { EASE } from './Motion';
import { Press } from './Press';
import { Text } from './ui';

/** The edge of the field in use turns black. */
function useFocusLight(error?: boolean) {
  const [focused, setFocused] = useState(false);
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withTiming(focused ? 1 : 0, { duration: 200, easing: EASE }));
  }, [focused, t]);
  const light = useAnimatedStyle(() => ({ borderColor: error ? colors.red : interpolateColor(t.value, [0, 1], [colors.field, colors.ink]), boxShadow: `0px 0px 0px ${t.value}px ${error ? colors.red : colors.ink}` }));
  return { setFocused, light };
}

export function Field({ label, error, secret, search, ...input }: TextInputProps & { label: string; error?: string | null; secret?: boolean; /** The rounder field with a looking glass. */ search?: boolean }) {
  const [hidden, setHidden] = useState(true);
  const { setFocused, light } = useFocusLight(!!error);
  return (
    <View style={styles.flex}>
      <Text variant="small" style={styles.label}>{label}</Text>
      <Animated.View style={[styles.box, search ? styles.boxSearch : null, light]}>
        {search ? <View style={styles.glass}><Line name="search" size={20} color={colors.soft} /></View> : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.faint}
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
            <Line name="eye" color={hidden ? colors.faint : colors.ink} />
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
        placeholderTextColor={colors.faint}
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

/** A row of choices where one can be picked. The black pill slides to the new choice. */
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
    else x.set(withTiming(Math.max(at, 0), { duration: 260, easing: EASE }));
    seen.set(withTiming(at < 0 ? 0 : 1, { duration: 200 }));
    before.current = at;
  }, [at, x, seen]);
  const thumb = useAnimatedStyle(() => ({ width: cell, opacity: seen.value, transform: [{ translateX: x.value * cell }] }), [cell]);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={styles.segments}>
      <Animated.View pointerEvents="none" style={[styles.thumb, thumb]} />
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <Press key={String(o.value)} accessibilityRole="radio" aria-checked={on} onPress={() => onChange(o.value)} style={styles.segment}>
            {i > 0 && at !== i && at !== i - 1 ? <View style={styles.divider} /> : null}
            <Text style={styles.segmentText} color={on ? colors.onAct : colors.ink} center>{o.label}</Text>
          </Press>
        );
      })}
    </View>
  );
}

const TRACK = 70;
const KNOB = 28;

/** A sliding switch with the word inside the track. Empty is off, black is on. */
export function Toggle({ label, value, onChange, on = 'ON', off = 'OFF', disabled }: { label: string; value: boolean; onChange: (v: boolean) => void; on?: string; off?: string; disabled?: boolean }) {
  const x = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    x.value = withTiming(value ? 1 : 0, { duration: 200, easing: EASE });
  }, [value, x]);
  const knob = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(x.value, [0, 1], [colors.faint, colors.white]), transform: [{ translateX: x.value * (TRACK - KNOB - 10) }] }));
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(x.value, [0, 1], [colors.white, colors.act]), borderColor: interpolateColor(x.value, [0, 1], [colors.field, colors.act]) }));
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
        <Text variant="small" maxFontSizeMultiplier={1.1} style={[styles.toggleWord, value ? styles.wordLeft : styles.wordRight]} color={value ? colors.onAct : colors.soft}>{value ? on : off}</Text>
        <Animated.View style={[styles.knob, knob]} />
      </Animated.View>
    </Pressable>
  );
}

/** The frame around the answers to one question. */
export const Answers = ({ children }: { children: ReactNode }) => <View style={styles.answers}>{children}</View>;

/** Long enough to see the answer fill with colour before the next question comes. */
const SEE_ANSWER = 230;

/** An answer to a question that is read aloud. It fills with black, or red for danger, then the next question comes. */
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
  const ink = on ? colors.onAct : colors.ink;
  return (
    <Press accessibilityRole="button" disabled={picked} onPress={() => setPicked(true)} ripple={ripples.onLight} round={radius.inner} style={[styles.answer, short ? styles.answerShort : null]}>
      <Animated.View pointerEvents="none" style={[styles.answerFill, { backgroundColor: danger ? colors.red : colors.act }, fill]} />
      <View style={[styles.answerIcon, short ? styles.answerIconShort : null, danger ? styles.answerIconDanger : null, on ? styles.answerIconOn : null]}><Line name={icon} size={20} color={danger ? tones.red.fg : colors.ink} /></View>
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
  const cell = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.value, [0, 1], [colors.white, colors.white]), borderColor: interpolateColor(t.value, [0, 1], [colors.white, colors.act]) }));
  const mark = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.value, [0, 1], [colors.white, colors.act]), borderColor: interpolateColor(t.value, [0, 1], [colors.field, colors.act]) }));
  return (
    <Press accessibilityRole="radio" aria-checked={on} onPress={onPress} ripple={ripples.onLight} round={radius.inner} shrink={0.985}>
      <Animated.View style={[styles.pick, cell]}>
        <Text variant="strong" style={styles.flex}>{label}</Text>
        <Animated.View style={[styles.mark, mark]}>{on ? <Line name="check" size={15} color={colors.onAct} width={2.4} /> : null}</Animated.View>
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
    t.set(withTiming(on ? 1 : 0, { duration: 140, easing: EASE }));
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
    <Press key={k} accessibilityRole="button" accessibilityLabel={k} disabled={disabled} onPress={() => onKey(k)} shrink={0.96} ripple={ripples.onLight} round={radius.inner} style={[styles.key, styles.keyFace, disabled ? styles.dim : null]}>
      <Text variant="number" style={styles.keyText}>{k}</Text>
    </Press>
  );
  return (
    <View style={styles.pad}>
      {KEYS.map(key)}
      {onFinger ? (
        <Press accessibilityRole="button" accessibilityLabel="Use fingerprint or face" onPress={onFinger} style={styles.key}>
          <Line name="finger" size={29} color={colors.ink} width={1.5} />
        </Press>
      ) : (
        <View style={styles.key} />
      )}
      {key('0')}
      <Press accessibilityRole="button" accessibilityLabel="Delete" onPress={onDelete} style={styles.key}>
        <Line name="del" size={25} color={colors.ink} width={1.5} />
      </Press>
    </View>
  );
}

/** Browsers draw their own black focus line. The fields here already show focus with a black edge. */
const noWebOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

const SEGMENT_PAD = 5;

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  dim: { opacity: 0.5 },
  label: { fontFamily: fonts.medium, paddingHorizontal: 3, paddingBottom: 6 },
  error: { paddingHorizontal: 3, paddingTop: 5 },
  box: { minHeight: 54, borderRadius: radius.field, borderWidth: 1, borderColor: colors.field, backgroundColor: colors.white, flexDirection: 'row', alignItems: 'center' },
  boxSearch: { borderRadius: 28 },
  glass: { marginLeft: 18 },
  input: { flex: 1, minWidth: 0, minHeight: 50, paddingHorizontal: 15, paddingVertical: 0, fontFamily: fonts.medium, fontSize: 16.5, color: colors.ink },
  inputSearch: { paddingLeft: 11 },
  eye: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  big: { height: 92, width: '100%', borderWidth: 1, borderColor: colors.field, borderRadius: radius.inner, backgroundColor: colors.white, textAlign: 'center', fontFamily: fonts.head, fontSize: 48, letterSpacing: -2, color: colors.ink, padding: 0 },
  segments: { flexDirection: 'row', padding: SEGMENT_PAD, borderRadius: 28, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  segment: { flex: 1, minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  segmentText: { fontFamily: fonts.semi, fontSize: 14.5, lineHeight: 18 },
  divider: { position: 'absolute', left: 0, top: 13, bottom: 13, width: 1, backgroundColor: colors.field },
  thumb: { position: 'absolute', left: SEGMENT_PAD, top: SEGMENT_PAD, bottom: SEGMENT_PAD, borderRadius: 24, backgroundColor: colors.act },
  toggle: { width: TRACK, height: KNOB + 10, borderRadius: 20, borderWidth: 1.5, justifyContent: 'center' },
  toggleWord: { position: 'absolute', fontFamily: fonts.semi, fontSize: 11.5, lineHeight: 15 },
  wordLeft: { left: 10 },
  wordRight: { right: 9 },
  knob: { position: 'absolute', left: 3.5, width: KNOB, height: KNOB, borderRadius: KNOB / 2 },
  answers: { gap: 4, padding: 6, borderRadius: radius.card, backgroundColor: colors.card },
  answer: { minHeight: 62, borderRadius: radius.inner, paddingLeft: 9, paddingRight: 18, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.inner },
  answerShort: { minHeight: 52, paddingVertical: 5, paddingLeft: 7 },
  answerFill: { ...StyleSheet.absoluteFill, borderRadius: radius.inner },
  answerIcon: { width: 44, height: 44, borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.tile },
  answerIconShort: { width: 40, height: 40, borderRadius: 13 },
  answerIconDanger: { backgroundColor: tones.red.bg },
  answerIconOn: { backgroundColor: colors.white },
  answerText: { flex: 1, minWidth: 0, fontSize: 17.5, lineHeight: 23 },
  answerSub: { fontSize: 15, lineHeight: 20 },
  picks: { gap: 4 },
  pick: { minHeight: 56, borderRadius: radius.inner, borderWidth: 1.5, paddingLeft: 15, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  mark: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 18, paddingVertical: 12 },
  dot: { width: 16, height: 16, borderRadius: 8, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.field },
  dotOn: { position: 'absolute', left: -1.5, top: -1.5, width: 16, height: 16, borderRadius: 8, backgroundColor: colors.act },
  dotError: { borderColor: colors.red, backgroundColor: tones.red.bg },
  pad: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, width: 318, maxWidth: '100%', alignSelf: 'center' },
  key: { width: 100, height: 64, borderRadius: radius.inner, alignItems: 'center', justifyContent: 'center' },
  keyFace: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  keyText: { fontSize: 25, lineHeight: 31, letterSpacing: 0 },
});
