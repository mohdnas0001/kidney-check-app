import { LinearGradient } from 'expo-linear-gradient';
import { memo, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors, gradients } from '../theme';

/** The page behind every screen: sky at the top, a breath of mint, then plain light grey. */
export const Backdrop = memo(function Backdrop({ tone = 'light' }: { tone?: 'light' | 'emergency' }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const red = tone === 'emergency';
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {red
        ? <LinearGradient colors={gradients.emergency} style={StyleSheet.absoluteFill} />
        : <LinearGradient colors={[colors.bgTop, colors.bgMint, colors.bg, colors.bgBottom]} locations={[0, 0.34, 0.62, 1]} style={StyleSheet.absoluteFill} />}
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`${id}-mint`} cx="50%" cy="40%" r="60%">
            <Stop offset="0" stopColor={red ? '#FF9A8E' : '#CDEFC0'} stopOpacity={red ? 0.18 : 0.42} />
            <Stop offset="1" stopColor={red ? '#FF9A8E' : '#CDEFC0'} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id}-mint)`} />
      </Svg>
    </View>
  );
});
