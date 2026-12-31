import { LinearGradient } from 'expo-linear-gradient';
import { memo, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors, deep } from '../theme';

/** The page behind every screen: soft grey with a green light from the top corner. */
export const Backdrop = memo(function Backdrop({ tone = 'light' }: { tone?: 'light' | 'emergency' }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const red = tone === 'emergency';
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient colors={red ? deep.red : [colors.bgTop, colors.bg, colors.bgBottom]} style={StyleSheet.absoluteFill} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`${id}-a`} cx="92%" cy="0%" r="62%">
            <Stop offset="0" stopColor={red ? '#FF9A8E' : '#A9D6BF'} stopOpacity={red ? 0.24 : 0.42} />
            <Stop offset="1" stopColor={red ? '#FF9A8E' : '#A9D6BF'} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id={`${id}-b`} cx="0%" cy="46%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={red ? 0.08 : 0.75} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id}-b)`} />
        <Rect width="100%" height="100%" fill={`url(#${id}-a)`} />
      </Svg>
    </View>
  );
});
