import { useState } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { tap } from '../services/haptics';

const Moving = Animated.createAnimatedComponent(Pressable);

/** A soft circle that grows from the finger. */
function useRipple() {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const size = useSharedValue(0);
  const grow = useSharedValue(0);
  const seen = useSharedValue(0);
  const start = (e: GestureResponderEvent, width: number) => {
    // A browser names the same place in another way.
    const at = e.nativeEvent as Partial<{ locationX: number; locationY: number; offsetX: number; offsetY: number }>;
    x.set(at.locationX ?? at.offsetX ?? width / 2);
    y.set(at.locationY ?? at.offsetY ?? 0);
    size.set(width * 2.2);
    grow.set(0);
    grow.set(withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) }));
    seen.set(withSequence(withTiming(1, { duration: 60 }), withTiming(0, { duration: 520 })));
  };
  const style = useAnimatedStyle(() => ({
    left: x.value - size.value / 2, top: y.value - size.value / 2, width: size.value, height: size.value, borderRadius: size.value / 2,
    opacity: seen.value, transform: [{ scale: 0.08 + 0.92 * grow.value }],
  }));
  return { start, style };
}

interface Props extends Omit<PressableProps, 'style' | 'children'> {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Shows a soft circle in this colour where the finger lands. */
  ripple?: string;
  /** The corners of the ripple, the same as the corners of the button. */
  round?: number;
  /** How far it shrinks under the finger. */
  shrink?: number;
}

/** Anything that can be pressed: it sinks a little under the finger, comes back, and gives a small vibration. */
export function Press({ style, children, onPress, onPressIn, onPressOut, ripple, round = 0, shrink = 0.97, ...rest }: Props) {
  const down = useSharedValue(0);
  const [width, setWidth] = useState(0);
  const wave = useRipple();
  const move = useAnimatedStyle(() => ({ transform: [{ scale: 1 - down.value * (1 - shrink) }] }));
  return (
    <Moving
      {...rest}
      onLayout={ripple ? (e) => setWidth(e.nativeEvent.layout.width) : undefined}
      onPressIn={(e) => {
        down.set(withTiming(1, { duration: 90 }));
        if (ripple) wave.start(e, width);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        down.set(withTiming(0, { duration: 220, easing: Easing.out(Easing.cubic) }));
        onPressOut?.(e);
      }}
      onPress={(e) => {
        tap();
        onPress?.(e);
      }}
      style={[style, move]}
    >
      {ripple ? (
        <View pointerEvents="none" style={[styles.clip, { borderRadius: round }]}>
          <Animated.View style={[styles.wave, { backgroundColor: ripple }, wave.style]} />
        </View>
      ) : null}
      {children}
    </Moving>
  );
}

const styles = StyleSheet.create({
  clip: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  wave: { position: 'absolute' },
});
