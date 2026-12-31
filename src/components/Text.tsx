import { StyleSheet, Text as RNText, useWindowDimensions, View, type TextProps } from 'react-native';
import { colors, fonts, type, type Variant, type Weight } from '../theme';
import { Icon, type IconName, type IconSize } from './Icon';

/** How much the words may grow with the text size of the phone. */
const GROW = 1.4;

type TextProperties = TextProps & { variant?: Variant; weight?: Weight; color?: string; center?: boolean };

export function Text({ variant = 'body', weight, color, center, style, ...rest }: TextProperties) {
  return (
    <RNText
      maxFontSizeMultiplier={GROW}
      {...rest}
      style={[styles.text, type[variant], variant === 'small' ? styles.soft : null, weight ? { fontFamily: fonts[weight] } : null, color ? { color } : null, center ? styles.center : null, style]}
    />
  );
}

/** An icon and its words. The icon stands in a box as tall as the first line, so both share one centre, also when the words wrap or grow. */
export function IconText({ icon, size = 20, variant = 'strong', color, iconColor, style, children, ...rest }: TextProperties & { icon: IconName; size?: IconSize; iconColor?: string }) {
  const { fontScale } = useWindowDimensions();
  const height = type[variant].lineHeight * Math.min(fontScale, rest.maxFontSizeMultiplier ?? GROW);
  return (
    <View style={[styles.iconText, style]}>
      <View style={[styles.middle, { height }]}><Icon name={icon} size={size} color={iconColor ?? color} /></View>
      <Text {...rest} variant={variant} color={color} style={styles.shrink}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Android adds room above the letters, which pushes them below the middle.
  text: { color: colors.ink, includeFontPadding: false },
  soft: { color: colors.soft },
  center: { textAlign: 'center' },
  shrink: { flexShrink: 1, minWidth: 0 },
  middle: { justifyContent: 'center' },
  iconText: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
});
