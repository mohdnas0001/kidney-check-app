import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text as RNText, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import { colors, fonts, ripples } from '../theme';
import { Line, type LineName } from './Icon';
import { EASE } from './Motion';
import { Press } from './Press';

/** `main` is the one thing to do next. Use it once on a screen. */
type Kind = 'main' | 'light' | 'red' | 'white' | 'onDark' | 'onRed' | 'clear';
const looks: Record<Kind, { fill: string; ink: string; /** The circle and the arrow at the end. */ ball?: string; arrow?: string }> = {
  main: { fill: colors.act, ink: colors.onAct, ball: colors.white, arrow: colors.ink },
  light: { fill: colors.white, ink: colors.ink },
  red: { fill: colors.red, ink: colors.onRed, ball: colors.white, arrow: colors.redDeep },
  white: { fill: colors.white, ink: colors.redDeep },
  onDark: { fill: colors.white, ink: colors.ink, ball: colors.act, arrow: colors.white },
  onRed: { fill: colors.white, ink: colors.redDeep, ball: colors.redDeep, arrow: colors.white },
  clear: { fill: 'transparent', ink: colors.ink },
};

const BALL = 44;

/** The circle at the end of a big button. On a press one arrow leaves and the next one comes in. */
function ArrowBall({ on, run, busy, fill, ink }: { on: SharedValue<number>; run: SharedValue<number>; busy: boolean; fill: string; ink: string }) {
  const ball = useAnimatedStyle(() => ({ opacity: 0.6 + 0.4 * on.value }));
  const leaving = useAnimatedStyle(() => ({ transform: [{ translateX: run.value * BALL }] }));
  const coming = useAnimatedStyle(() => ({ transform: [{ translateX: (run.value - 1) * BALL }] }));
  return (
    <Animated.View style={[styles.ball, { backgroundColor: fill }, ball]}>
      {busy ? <ActivityIndicator color={ink} /> : (
        <>
          <Animated.View style={[styles.arrow, leaving]}><Line name="arrow" size={21} color={ink} width={1.8} /></Animated.View>
          <Animated.View style={[styles.arrow, coming]}><Line name="arrow" size={21} color={ink} width={1.8} /></Animated.View>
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
  const withBall = !compact && look.ball !== undefined && look.arrow !== undefined;
  const on = useSharedValue(disabled ? 0 : 1);
  const run = useSharedValue(0);
  useEffect(() => {
    on.set(withTiming(disabled ? 0 : 1, { duration: 220, easing: EASE }));
  }, [on, disabled]);
  const fill = useAnimatedStyle(() => ({ backgroundColor: kind === 'clear' ? 'transparent' : interpolateColor(on.value, [0, 1], [colors.disabled, look.fill]) }));
  const words = useAnimatedStyle(() => ({ color: interpolateColor(on.value, [0, 1], [colors.disabledInk, color ?? look.ink]) }));

  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      aria-disabled={disabled} aria-busy={busy}
      disabled={disabled || busy}
      onPressIn={() => run.set(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: 320, easing: EASE })))}
      onPress={onPress}
      ripple={kind === 'main' || kind === 'red' ? ripples.onDark : ripples.onLight} round={30}
      style={[styles.button, compact ? styles.compact : null, style]}
    >
      <Animated.View pointerEvents="none" style={[styles.fill, kind === 'light' && !disabled ? styles.edgeLine : null, fill]} />
      {!withBall && busy ? <ActivityIndicator color={ink} /> : icon ? <View style={withBall ? styles.lead : null}><Line name={icon} size={20} color={ink} width={1.8} /></View> : null}
      <Animated.Text maxFontSizeMultiplier={1.3} style={[styles.text, compact ? styles.textCompact : null, withBall ? [styles.grow, icon ? null : styles.edge] : null, words]}>{title}</Animated.Text>
      {withBall ? <ArrowBall on={on} run={run} busy={busy} fill={look.ball ?? colors.white} ink={look.arrow ?? colors.ink} /> : null}
    </Press>
  );
}

/** A small round-ended button inside a row. */
export function SmallAction({ title, label, onPress }: { title: string; label?: string; onPress: () => void }) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={label ?? title} onPress={onPress} hitSlop={6} ripple={ripples.onDark} round={22} shrink={0.95} style={styles.small}>
      <RNText maxFontSizeMultiplier={1.2} numberOfLines={1} style={styles.smallText}>{title}</RNText>
    </Press>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 58, borderRadius: 30, paddingHorizontal: 7, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  compact: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 6 },
  fill: { ...StyleSheet.absoluteFill, borderRadius: 30, zIndex: -1 },
  edgeLine: { borderWidth: 1, borderColor: colors.line },
  lead: { paddingLeft: 14 },
  ball: { width: BALL, height: BALL, borderRadius: BALL / 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  arrow: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: fonts.semi, fontSize: 16.5, lineHeight: 22, letterSpacing: -0.2, textAlign: 'center', flexShrink: 1 },
  textCompact: { fontSize: 15, lineHeight: 20, letterSpacing: -0.1 },
  grow: { flex: 1, minWidth: 0, textAlign: 'left' },
  edge: { paddingLeft: 17 },
  small: { minHeight: 44, minWidth: 64, borderRadius: 22, paddingHorizontal: 17, alignItems: 'center', justifyContent: 'center', flexShrink: 0, backgroundColor: colors.act },
  smallText: { fontFamily: fonts.semi, fontSize: 14, lineHeight: 18, color: colors.onAct },
});
