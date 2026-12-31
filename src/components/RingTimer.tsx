import { useEffect, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { countdown } from '../domain/time';
import { useNow } from '../hooks/useNow';
import { colors, fonts, tabular, tones } from '../theme';
import { Icon, Line, type IconName } from './Icon';
import { Panel, Text } from './ui';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  label: string;
  icon: IconName;
  endsAt: number;
  length: number;
  /** Takes the whole width, when it is the only timer on the screen. */
  big?: boolean;
  doneText?: string;
}

export function RingTimer({ label, icon, endsAt, length, big, doneText = 'Done' }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const now = useNow();
  // The shared clock can be a moment behind, so a new timer never shows more than its full time.
  const left = Math.min(length, Math.max(0, endsAt - now));
  const done = left === 0;
  const size = big ? 212 : 136;
  const width = big ? 13 : 10;
  const r = size / 2 - width;
  const around = 2 * Math.PI * r;
  // Sixty small marks inside the ring, like a clock.
  const marks = 2 * Math.PI * (r - width - 3);
  const share = useSharedValue(Math.min(1, left / length));

  useEffect(() => {
    share.value = withTiming(Math.min(1, left / length), { duration: 950, easing: Easing.linear });
  }, [left, length, share]);
  const ring = useAnimatedProps(() => ({ strokeDashoffset: around * (1 - share.value) }));

  return (
    <Panel style={styles.panel}>
      <View accessibilityRole="timer" accessibilityLabel={`${label}, ${done ? doneText : `${countdown(left)} left`}`} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={styles.svg}>
          <Defs>
            <LinearGradient id={`${id}-ring`} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#7CC5A0" />
              <Stop offset="1" stopColor={colors.sageDark} />
            </LinearGradient>
          </Defs>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={done ? tones.green.solid : '#E1E9E5'} strokeWidth={width} fill={done ? tones.green.bg : 'none'} />
          {done ? null : <Circle cx={size / 2} cy={size / 2} r={r - width - 3} fill="none" stroke="#B9C7C0" strokeWidth={5} strokeDasharray={[1.4, marks / 60 - 1.4]} />}
          {done ? null : (
            <AnimatedCircle
              cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id}-ring)`} strokeWidth={width} strokeLinecap="round"
              strokeDasharray={[around, around]} animatedProps={ring}
            />
          )}
        </Svg>
        {done ? <View><Line name="check" size={big ? 44 : 30} color={tones.green.fg} width={2.8} /></View> : null}
        <Text maxFontSizeMultiplier={1.1} color={done ? tones.green.fg : colors.ink} style={[styles.time, big ? styles.timeBig : null, done ? styles.done : null]}>{done ? doneText : countdown(left)}</Text>
      </View>
      <View style={styles.label}>
        <Icon name={icon} size={26} />
        <Text variant="strong">{label}</Text>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, alignItems: 'center', gap: 12, paddingHorizontal: 8, paddingVertical: 18 },
  svg: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
  time: { fontFamily: fonts.headBold, fontSize: 29, lineHeight: 35, letterSpacing: -0.6, ...tabular },
  timeBig: { fontSize: 50, lineHeight: 58, letterSpacing: -1.4 },
  done: { fontFamily: fonts.semi, fontSize: 16, lineHeight: 21, letterSpacing: 0 },
  label: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
