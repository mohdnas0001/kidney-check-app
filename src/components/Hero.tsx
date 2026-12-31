import { LinearGradient } from 'expo-linear-gradient';
import { useId, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { deep, shadowDeep, type Deep } from '../theme';
import { Press } from './ui';

interface Props {
  children: ReactNode;
  tone?: Deep;
  onPress?: () => void;
  label?: string;
  style?: StyleProp<ViewStyle>;
}

/** The dark panel for the one thing that matters most on a screen. Use it once per screen. */
export function Hero({ children, tone = 'sage', onPress, label, style }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const inside = (
    <>
      <View pointerEvents="none" style={styles.clip}>
        <LinearGradient colors={deep[tone]} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id={`${id}-glow`} cx="88%" cy="4%" r="70%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.3" />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${id}-glow)`} />
          {[54, 92, 134].map((r) => <Circle key={r} cx="94%" cy="6%" r={r} fill="none" stroke="#FFFFFF" strokeOpacity={0.1} strokeWidth={1.2} />)}
        </Svg>
      </View>
      {children}
    </>
  );
  if (!onPress) return <View style={[styles.hero, style]}>{inside}</View>;
  return <Press accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[styles.hero, style]}>{inside}</Press>;
}

const styles = StyleSheet.create({
  hero: { borderRadius: 32, padding: 20, gap: 16, ...shadowDeep },
  clip: { ...StyleSheet.absoluteFill, borderRadius: 32, overflow: 'hidden' },
});
