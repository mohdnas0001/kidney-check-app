import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text as RNText, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import { colors, fonts, glow, gradients, shadow } from '../theme';
import { Line, type LineName } from './Icon';
import { EASE } from './Motion';
import { Press } from './Press';

/** `main` is the one thing to do next. Use it once on a screen. */
type Kind = 'main' | 'light' | 'red' | 'white' | 'clear';
const looks: Record<Kind, { fill: readonly [string, string] | null; ink: string; glow: ViewStyle | null }> = {
  main: { fill: gradients.leaf, ink: colors.onLeaf, glow: glow.leaf },
  light: { fill: gradients.white, ink: colors.ink, glow: shadow },
  red: { fill: gradients.red, ink: '#FFFFFF', glow: glow.red },
  white: { fill: gradients.white, ink: colors.redDeep, glow: shadow },
  clear: { fill: null, ink: colors.ink, glow: null },
};

const BALL = 46;

/** The white ball at the end of a big button. On a press one arrow leaves and the next one comes in. */
function ArrowBall({ on, run, busy, ink }: { on: SharedValue<number>; run: SharedValue<number>; busy: boolean; ink: string }) {
  const ball = useAnimatedStyle(() => ({ opacity: 0.55 + 0.45 * on.value, transform: [{ scale: 0.82 + 0.18 * on.value }] }));
  const leaving = useAnimatedStyle(() => ({ transform: [{ translateX: run.value * BALL }] }));
  const coming = useAnimatedStyle(() => ({ transform: [{ translateX: (run.value - 1) * BALL }] }));
  return (
    <Animated.View style={[styles.ball, ball]}>
      {busy ? <ActivityIndicator color={ink} /> : (
        <>
          <Animated.View style={[styles.arrow, leaving]}><Line name="go" size={21} color={ink} width={2.4} /></Animated.View>
          <Animated.View style={[styles.arrow, coming]}><Line name="go" size={21} color={ink} width={2.4} /></Animated.View>
        </>
      )}
    </Animated.View>
  );
}

interface Props {
  title: string;
  /** What a screen reader says, when the title alone is not enough. */
  label?: string;
  kind?: Kind;
  icon?: LineName;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
  compact?: boolean;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({ title, label, kind = 'main', icon, onPress, disabled = false, busy = false, compact, color, style }: Props) {
  const look = looks[kind];
  const ink = disabled ? colors.disabledInk : (color ?? look.ink);
  const withBall = !compact && (kind === 'main' || kind === 'red');
  const on = useSharedValue(disabled ? 0 : 1);
  const run = useSharedValue(0);
  useEffect(() => {
    on.set(withTiming(disabled ? 0 : 1, { duration: 300, easing: EASE }));
  }, [on, disabled]);
  const fill = useAnimatedStyle(() => ({ opacity: on.value }));
  const words = useAnimatedStyle(() => ({ color: interpolateColor(on.value, [0, 1], [colors.disabledInk, color ?? look.ink]) }));

  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      aria-disabled={disabled} aria-busy={busy}
      disabled={disabled || busy}
      onPressIn={() => run.set(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: 380, easing: EASE })))}
      onPress={onPress}
      ripple={kind === 'main' || kind === 'red' ? 'rgba(255,255,255,0.34)' : 'rgba(142,210,122,0.28)'} round={34}
      style={[styles.button, compact ? styles.compact : null, disabled ? styles.off : look.glow, style]}
    >
      {look.fill ? (
        <Animated.View pointerEvents="none" style={[styles.fill, fill]}>
          <LinearGradient colors={look.fill} style={StyleSheet.absoluteFill} />
          <View style={styles.rim} />
        </Animated.View>
      ) : null}
      {withBall && icon ? <View style={[styles.ring, disabled ? styles.ringOff : null]}><Line name={icon} size={21} color={ink} width={2.2} /></View> : null}
      {!withBall && (busy ? <ActivityIndicator color={ink} /> : icon ? <View><Line name={icon} size={20} color={ink} width={2.2} /></View> : null)}
      <Animated.Text maxFontSizeMultiplier={1.3} style={[styles.text, compact ? styles.textCompact : null, withBall ? [styles.grow, icon ? null : styles.edge] : null, words]}>{title}</Animated.Text>
      {withBall ? <ArrowBall on={on} run={run} busy={busy} ink={kind === 'red' ? colors.redDeep : colors.ink} /> : null}
    </Press>
  );
}

/** A small round-ended button inside a row. */
export function SmallAction({ title, label, onPress }: { title: string; label?: string; onPress: () => void }) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={label ?? title} onPress={onPress} hitSlop={6} ripple="rgba(255,255,255,0.5)" round={21} shrink={0.93} style={styles.small}>
      <LinearGradient pointerEvents="none" colors={gradients.leaf} style={styles.fill}><View style={styles.rim} /></LinearGradient>
      <RNText maxFontSizeMultiplier={1.2} numberOfLines={1} style={styles.smallText}>{title}</RNText>
    </Press>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 60, borderRadius: 32, paddingHorizontal: 7, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  compact: { minHeight: 48, borderRadius: 26, paddingHorizontal: 16, paddingVertical: 6, gap: 9 },
  off: { backgroundColor: colors.disabled },
  fill: { ...StyleSheet.absoluteFill, borderRadius: 32, overflow: 'hidden' },
  rim: { ...StyleSheet.absoluteFill, borderRadius: 32, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.55)' },
  ring: { width: BALL, height: BALL, borderRadius: BALL / 2, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.75)', backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  ringOff: { borderColor: 'rgba(255,255,255,0.6)' },
  ball: { width: BALL, height: BALL, borderRadius: BALL / 2, backgroundColor: '#FFFFFF', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  arrow: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: fonts.head, fontSize: 17.5, lineHeight: 23, textAlign: 'center', flexShrink: 1 },
  textCompact: { fontSize: 15.5, lineHeight: 20 },
  grow: { flex: 1, minWidth: 0, textAlign: 'left' },
  edge: { paddingLeft: 19 },
  small: { minHeight: 42, minWidth: 64, borderRadius: 21, paddingHorizontal: 17, alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0px 4px 12px rgba(108,186,88,0.28)' },
  smallText: { fontFamily: fonts.semi, fontSize: 14, lineHeight: 18, color: colors.onLeaf },
});
