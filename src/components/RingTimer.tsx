import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { countdown } from '../domain/time';
import { colors, fonts, tabular, tones } from '../theme';
import { useNow } from '../hooks/useNow';
import { Icon, type IconName } from './Icon';
import { Panel, Text } from './ui';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  label: string;
  icon: IconName;
  endsAt: number;
  length: number;
  size?: number;
  doneText?: string;
}

export function RingTimer({ label, icon, endsAt, length, size = 128, doneText = 'Done' }: Props) {
  const now = useNow();
  const left = Math.max(0, endsAt - now);
  const done = left === 0;
  const r = size / 2 - 8;
  const around = 2 * Math.PI * r;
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
            <LinearGradient id={`ring-${icon}`} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#8FBFA3" />
              <Stop offset="1" stopColor={colors.sageDark} />
            </LinearGradient>
          </Defs>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={done ? tones.green.bg : '#DDE3E0'} strokeWidth={9} fill="none" />
          {done ? null : (
            <AnimatedCircle
              cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#ring-${icon})`} strokeWidth={9} strokeLinecap="round"
              strokeDasharray={[around, around]} animatedProps={ring}
            />
          )}
        </Svg>
        <Text maxFontSizeMultiplier={1.1} color={done ? tones.green.fg : colors.ink} style={[styles.time, done ? styles.done : null]}>{done ? doneText : countdown(left)}</Text>
      </View>
      <View style={styles.label}>
        <Icon name={icon} size={24} />
        <Text variant="strong">{label}</Text>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, alignItems: 'center', gap: 10, paddingHorizontal: 10, paddingVertical: 18 },
  svg: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
  time: { fontFamily: fonts.head, fontSize: 28, lineHeight: 34, ...tabular },
  done: { fontSize: 20 },
  label: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
