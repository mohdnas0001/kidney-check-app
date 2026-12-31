import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { colors, radius, ripples, space } from '../theme';
import { Icon, type IconName } from './Icon';
import { EASE } from './Motion';
import { Press } from './Press';
import { Text, Tile } from './ui';

/** A cell that opens to show more. The most important words stay visible when it is closed. */
export function Fold({ icon, title, sub, children, start = false }: { icon: IconName; title: string; sub?: string; children: ReactNode; start?: boolean }) {
  const [open, setOpen] = useState(start);
  const [height, setHeight] = useState(0);
  const t = useSharedValue(start ? 1 : 0);
  useEffect(() => {
    t.set(withTiming(open ? 1 : 0, { duration: 320, easing: EASE }));
  }, [open, t]);
  const body = useAnimatedStyle(() => ({ height: height * t.value, opacity: t.value }));
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: `${t.value * 180}deg` }] }));
  return (
    <View style={styles.cell}>
      <Press accessibilityRole="button" accessibilityLabel={`${title}${sub ? `, ${sub}` : ''}`} aria-expanded={open} onPress={() => setOpen(!open)} ripple={ripples.onLight} round={radius.inner} style={styles.head}>
        <Tile icon={icon} />
        <View style={styles.words}>
          <Text variant="strong">{title}</Text>
          {sub ? <Text variant="small">{sub}</Text> : null}
        </View>
        <Animated.View style={[styles.end, turn]}><Icon name="down" size={20} color={colors.soft} /></Animated.View>
      </Press>
      <Animated.View aria-hidden={!open} pointerEvents={open ? 'auto' : 'none'} style={[styles.body, body]}>
        <View onLayout={(e) => setHeight(e.nativeEvent.layout.height)} style={styles.inside}>{children}</View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: { backgroundColor: colors.inner, borderRadius: radius.inner },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingVertical: 10, paddingHorizontal: space.inset },
  end: { marginRight: -5 },
  words: { flex: 1, minWidth: 0 },
  body: { overflow: 'hidden' },
  inside: { position: 'absolute', left: 0, right: 0, top: 0, padding: space.inset, paddingTop: 6, gap: 14 },
});
