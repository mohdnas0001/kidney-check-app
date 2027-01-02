import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme';

/** The same shapes as assets/logo.svg. */
const KIDNEY = 'M45 24A10 10 0 0 0 35 14C20 14 10 30 10 50C10 70 20 86 35 86A10 10 0 0 0 45 76V62A6 6 0 0 0 39 56H35A6 6 0 0 1 35 44H39A6 6 0 0 0 45 38Z';
const LINES = 'M60.2 19.2H70.6M60.2 34.6H82.9M69.2 50H84.8M60.2 65.4H82.9M60.2 80.8H70.6';

/** The sign of the app: one solid kidney, and one made of the lines of a scan. */
export const Logo = ({ size = 64 }: { size?: number }) => (
  <View aria-hidden style={[styles.box, { width: size, height: size, borderRadius: size * 0.27 }]}>
    <Svg width={size * 0.68} height={size * 0.68} viewBox="0 0 100 100">
      <Path d={KIDNEY} fill={colors.white} />
      <Path d={LINES} fill="none" stroke={colors.sky} strokeWidth={10.4} strokeLinecap="round" />
    </Svg>
  </View>
);

const styles = StyleSheet.create({ box: { backgroundColor: colors.act, alignItems: 'center', justifyContent: 'center' } });
