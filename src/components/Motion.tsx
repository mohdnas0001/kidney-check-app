import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

export const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const TIME = 340;
/** The pause between one card and the next when a screen opens. */
const STEP = 35;
const MOST = 7;

const OpenedAt = createContext(0);

/** Remembers when a screen opened, so only the first cards wait for each other. */
export function Opening({ children }: { children: ReactNode }) {
  const [at] = useState(() => Date.now());
  return <OpenedAt value={at}>{children}</OpenedAt>;
}

interface Props {
  children: ReactNode;
  /** The place in the row of cards that appear one after the other. */
  index?: number;
  from?: 'below' | 'right';
  style?: StyleProp<ViewStyle>;
}

/** Slides softly into place. Cards that come later, such as a warning, appear without a wait. */
export function Rise({ children, index = 0, from = 'below', style }: Props) {
  const openedAt = use(OpenedAt);
  const t = useSharedValue(0);
  useEffect(() => {
    const wait = Date.now() - openedAt < 500 ? Math.min(index, MOST) * STEP : 0;
    t.set(withDelay(wait, withTiming(1, { duration: TIME, easing: EASE })));
    // Plays once, when the card appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const move = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: from === 'right' ? [{ translateX: 28 * (1 - t.value) }] : [{ translateY: 10 * (1 - t.value) }],
  }));
  return <Animated.View style={[style, move]}>{children}</Animated.View>;
}
