import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { countdown } from '../domain/time';
import { useNow } from '../hooks/useNow';
import { colors, fonts, tabular, tones } from '../theme';
import { Icon, Line, type IconName } from './Icon';
import { Panel, Text } from './ui';

const TICKS = 60;

/** The marks from `from` to `to` around a circle, starting at the top. */
function marks(size: number, inner: number, outer: number, from: number, to: number): string {
  const c = size / 2;
  let d = '';
  for (let i = from; i < to; i++) {
    const a = (i / TICKS) * 2 * Math.PI - Math.PI / 2;
    const [x, y] = [Math.cos(a), Math.sin(a)];
    d += `M${(c + x * inner).toFixed(1)} ${(c + y * inner).toFixed(1)}L${(c + x * outer).toFixed(1)} ${(c + y * outer).toFixed(1)}`;
  }
  return d;
}

interface Props {
  label: string;
  icon: IconName;
  endsAt: number;
  length: number;
  /** Takes the whole width, when it is the only timer on the screen. */
  big?: boolean;
  doneText?: string;
}

/** Sixty fine marks, like an instrument. They go quiet one by one as the time runs out. */
export function RingTimer({ label, icon, endsAt, length, big, doneText = 'Done' }: Props) {
  const now = useNow();
  // The shared clock can be a moment behind, so a new timer never shows more than its full time.
  const left = Math.min(length, Math.max(0, endsAt - now));
  const done = left === 0;
  const size = big ? 216 : 138;
  const outer = size / 2 - 9;
  const inner = outer - (big ? 15 : 10);
  const gone = Math.min(TICKS, Math.round((1 - left / length) * TICKS));
  const share = useSharedValue(1 - Math.min(1, left / length));

  useEffect(() => {
    share.value = withTiming(1 - Math.min(1, left / length), { duration: 950, easing: Easing.linear });
  }, [left, length, share]);
  const hand = useAnimatedStyle(() => ({ transform: [{ rotate: `${share.value * 360}deg` }] }));
  const width = big ? 2 : 1.7;

  return (
    <Panel style={styles.panel}>
      <View accessibilityRole="timer" accessibilityLabel={`${label}, ${done ? doneText : `${countdown(left)} left`}`} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View style={StyleSheet.absoluteFill}>
          <Svg width={size} height={size}>
            <Path d={marks(size, inner, outer, 0, TICKS)} stroke={done ? tones.green.solid : '#CDD4D0'} strokeWidth={width} strokeLinecap="round" />
            {done ? null : <Path d={marks(size, inner, outer, gone, TICKS)} stroke={colors.ink} strokeWidth={width} strokeLinecap="round" />}
          </Svg>
        </View>
        {done ? null : <Animated.View pointerEvents="none" style={[styles.hand, hand]}><View style={styles.point} /></Animated.View>}
        {done ? <View><Line name="check" size={big ? 40 : 28} color={tones.green.fg} width={1.8} /></View> : null}
        <Text maxFontSizeMultiplier={1.1} color={done ? tones.green.fg : colors.ink} style={[styles.time, big ? styles.timeBig : null, done ? styles.done : null]}>{done ? doneText : countdown(left)}</Text>
      </View>
      <View style={styles.label}>
        <Icon name={icon} size={20} />
        <Text variant="strong">{label}</Text>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, alignItems: 'center', gap: 10, paddingHorizontal: 6, paddingVertical: 16 },
  hand: { ...StyleSheet.absoluteFill, alignItems: 'center' },
  point: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.pine },
  time: { fontFamily: fonts.head, fontSize: 30, lineHeight: 36, letterSpacing: -1, ...tabular },
  timeBig: { fontSize: 52, lineHeight: 60, letterSpacing: -2.2 },
  done: { fontFamily: fonts.semi, fontSize: 16, lineHeight: 21, letterSpacing: 0 },
  label: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
