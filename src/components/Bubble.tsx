import { memo, useEffect, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import type { Report } from '../theme';
import { Icon, Line, type IconName, type LineName } from './Icon';

/** Light, middle and edge of the glass. */
const glass: Record<Report, { body: readonly [string, string, string]; edge: string; ink: string }> = {
  green: { body: ['#FFFFFF', '#E3F3DF', '#A5D3A6'], edge: '#5E9F69', ink: '#1E6329' },
  amber: { body: ['#FFFFFF', '#FDEFD3', '#EFC67F'], edge: '#B97A1D', ink: '#814600' },
  red: { body: ['#FFFFFF', '#FDE6E3', '#EDA79F'], edge: '#B9463D', ink: '#A12720' },
};

/** Slow breathing stops after a while, so it does not use up the battery. */
const BREATHS = 8;

function Halo({ size, scale, depth, breath }: { size: number; scale: number; depth: number; breath: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 + breath.value * depth }] }));
  const d = size * scale;
  return <Animated.View style={[styles.halo, { width: d, height: d, borderRadius: d / 2 }, style]} />;
}

interface Props {
  size?: number;
  /** An object inside the ball. Without it the ball holds the two kidneys of the logo (same shapes as assets/logo.svg). */
  icon?: IconName;
  mark?: LineName;
  tone?: Report;
  /** How far the rings of light reach. */
  halo?: number;
}

/** The sign of the app: a glass ball with rings of light around it. */
export const Bubble = memo(function Bubble({ size = 84, icon, mark, tone = 'green', halo = 2 }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const breath = useSharedValue(0);
  const look = glass[tone];
  useEffect(() => {
    breath.set(withRepeat(withTiming(1, { duration: 2100, easing: Easing.inOut(Easing.sin) }), BREATHS * 2, true));
  }, [breath]);
  const inside = useAnimatedStyle(() => ({ transform: [{ translateY: (0.5 - breath.value) * size * 0.05 }, { rotate: `${(breath.value - 0.5) * 9}deg` }] }));
  const box = size * halo;
  const gap = halo - 1;

  return (
    <View aria-hidden style={{ width: box, height: box, alignItems: 'center', justifyContent: 'center' }}>
      <Halo size={size} scale={1 + gap} depth={-0.07} breath={breath} />
      <Halo size={size} scale={1 + gap * 0.62} depth={0.06} breath={breath} />
      <Halo size={size} scale={1 + gap * 0.28} depth={0.05} breath={breath} />
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id={`${id}-body`} cx="40%" cy="30%" r="74%">
              <Stop offset="0" stopColor={look.body[0]} />
              <Stop offset="0.55" stopColor={look.body[1]} />
              <Stop offset="1" stopColor={look.body[2]} />
            </RadialGradient>
            <LinearGradient id={`${id}-edge`} x1="0.2" y1="0.1" x2="0.8" y2="1">
              <Stop offset="0.35" stopColor={look.edge} stopOpacity="0" />
              <Stop offset="1" stopColor={look.edge} stopOpacity="0.75" />
            </LinearGradient>
          </Defs>
          <Circle cx={50} cy={50} r={49} fill={`url(#${id}-body)`} stroke="#FFFFFF" strokeWidth={1.6} />
          <Circle cx={50} cy={50} r={46} fill="none" stroke={`url(#${id}-edge)`} strokeWidth={3} />
        </Svg>
        <Animated.View style={[styles.inside, inside]}>
          {mark ? <Line name={mark} size={size * 0.46} color={look.ink} width={2.6} /> : icon ? <Icon name={icon} size={size * 0.52} /> : (
            <Svg width={size * 0.8} height={size * 0.8} viewBox="0 0 100 100">
              <Defs>
                <RadialGradient id={`${id}-k`} cx="34%" cy="20%" r="88%">
                  <Stop offset="0" stopColor="#E9FBE1" />
                  <Stop offset="0.42" stopColor="#8ED27A" />
                  <Stop offset="1" stopColor="#2F8033" />
                </RadialGradient>
                <LinearGradient id={`${id}-u`} x1="0" y1="50" x2="0" y2="90" gradientUnits="userSpaceOnUse">
                  <Stop offset="0" stopColor="#4FA341" />
                  <Stop offset="1" stopColor="#A5DB95" />
                </LinearGradient>
              </Defs>
              {[undefined, 'translate(100 0) scale(-1 1)'].map((side) => (
                <G key={side ?? 'left'} transform={side}>
                  <Path d="M39.5 51.5C45.5 52 47 58 47 66V88" fill="none" stroke={`url(#${id}-u)`} strokeWidth={5} strokeLinecap="round" />
                  <Path d="M43 25C31 14 13 24 12.5 45C12 65 25 81 36.5 78.5C46 76 45 66 41 58.5C38 53 38.5 48 42.5 43C48 36.5 50 31.5 43 25Z" fill={`url(#${id}-k)`} stroke="#FFFFFF" strokeWidth={1.6} />
                  <Path d="M19.5 42c1.2-7 5.5-12.5 11.5-14.4" fill="none" stroke="#FFFFFF" strokeWidth={3.6} strokeLinecap="round" strokeOpacity={0.85} />
                </G>
              ))}
            </Svg>
          )}
        </Animated.View>
        <Svg pointerEvents="none" width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id={`${id}-gloss`} x1="0" y1="0" x2="0.4" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Ellipse cx={34} cy={20} rx={19} ry={9} rotation={-28} originX={34} originY={20} fill={`url(#${id}-gloss)`} />
          <Path d="M30 90a45 45 0 0 0 40 0" fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={2.4} strokeLinecap="round" />
        </Svg>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  halo: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.42)', boxShadow: '0px 4px 18px rgba(60,120,90,0.05)' },
  inside: { alignItems: 'center', justifyContent: 'center' },
});
