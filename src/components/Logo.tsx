import { StyleSheet, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { colors } from '../theme';

/** One kidney and the tube below it. The same shapes as assets/logo.svg. */
const KIDNEY = 'M39 21C26 14 11 27 11 47C11 66 23 81 34.5 78.5C44 76.4 43.5 67.5 39 60.5C35.5 55 35.8 49.5 40 44.5C46.5 36.8 48 26 39 21Z';
const TUBE = 'M39 52.5C44.5 53 46.5 57.5 46.5 64V86';

const Half = ({ color, flip }: { color: string; flip?: boolean }) => (
  <G transform={flip ? 'translate(100 0) scale(-1 1)' : undefined}>
    <Path d={KIDNEY} fill={color} />
    <Path d={TUBE} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" />
  </G>
);

/** The sign of the app: two kidneys on black. */
export const Logo = ({ size = 64 }: { size?: number }) => (
  <View aria-hidden style={[styles.box, { width: size, height: size, borderRadius: size * 0.27 }]}>
    <Svg width={size * 0.74} height={size * 0.74} viewBox="0 1.2 100 100">
      <Half color={colors.white} />
      <Half color={colors.mint} flip />
    </Svg>
  </View>
);

const styles = StyleSheet.create({ box: { backgroundColor: colors.act, alignItems: 'center', justifyContent: 'center' } });
