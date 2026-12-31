import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { followUpList } from '../domain/followUp';
import { useApp } from '../store';
import { colors, fonts, ripples, shadowStrong } from '../theme';
import { Line, type LineName } from './Icon';
import { EASE } from './Motion';
import { Press } from './Press';
import { go, Text } from './ui';

const TABS: Record<string, { icon: LineName; label: string }> = {
  queue: { icon: 'queue', label: 'Queue' },
  'follow-up': { icon: 'follow', label: 'Follow-up' },
  today: { icon: 'day', label: 'Today' },
};

const WIDTH = 80;
const HEIGHT = 56;
const PAD = 5;

/** The black pill behind the open tab. Its front edge is quicker than its back edge, so it stretches while it moves. */
function Slider({ at }: { at: number }) {
  const front = useSharedValue(at);
  const back = useSharedValue(at);
  useEffect(() => {
    front.set(withTiming(at, { duration: 220, easing: EASE }));
    back.set(withTiming(at, { duration: 380, easing: EASE }));
  }, [at, front, back]);
  const pill = useAnimatedStyle(() => ({
    left: PAD + Math.min(front.value, back.value) * WIDTH,
    width: WIDTH + Math.abs(front.value - back.value) * WIDTH,
  }));
  return <Animated.View style={[styles.slider, pill]} />;
}

function Tab({ on, icon, label, dot, onPress }: { on: boolean; icon: LineName; label: string; dot: boolean; onPress: () => void }) {
  const ink = on ? colors.onAct : colors.ink;
  return (
    <Press accessibilityRole="tab" accessibilityLabel={label} aria-selected={on} onPress={onPress} shrink={0.95} style={styles.tab}>
      <View><Line name={icon} size={21} color={ink} width={1.7} /></View>
      <Text maxFontSizeMultiplier={1} numberOfLines={1} color={ink} style={styles.word}>{label}</Text>
      {dot && !on ? <View style={styles.dot} /> : null}
    </Press>
  );
}

/** One white capsule with three tabs, and the round scan button beside it. */
export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const appointments = useApp((s) => s.appointments);
  const people = useApp((s) => s.people);
  const contacts = useApp((s) => s.contacts);
  const [today] = useState(() => Date.now());
  const late = followUpList(appointments, people, contacts, today).some((f) => f.group === 'missed');

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
      <LinearGradient pointerEvents="none" colors={['rgba(245,246,245,0)', 'rgba(245,246,245,0.96)']} locations={[0, 0.6]} style={StyleSheet.absoluteFill} />
      <View style={styles.tabs}>
        <Slider at={state.index} />
        {state.routes.map((route, i) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const on = state.index === i;
          return (
            <Tab
              key={route.key} on={on} icon={tab.icon} label={tab.label} dot={route.name === 'follow-up' && late}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!on && !event.defaultPrevented) navigateToTab(route.key);
              }}
            />
          );
        })}
      </View>
      <Press accessibilityRole="button" accessibilityLabel="Scan a card or add a person" onPress={() => go('/scan')} shrink={0.94} ripple={ripples.onDark} round={33} style={styles.scan}>
        <View><Line name="scan" size={26} color={colors.white} width={1.7} /></View>
      </Press>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  tabs: { flexDirection: 'row', padding: PAD, borderRadius: 33, backgroundColor: colors.white, ...shadowStrong },
  slider: { position: 'absolute', top: PAD, height: HEIGHT, borderRadius: HEIGHT / 2, backgroundColor: colors.act },
  tab: { width: WIDTH, height: HEIGHT, alignItems: 'center', justifyContent: 'center', gap: 2 },
  word: { fontFamily: fonts.semi, fontSize: 12, lineHeight: 15 },
  dot: { position: 'absolute', top: 8, right: 24, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.red, borderWidth: 1.5, borderColor: colors.white },
  scan: { width: 66, height: 66, borderRadius: 33, backgroundColor: colors.pine, alignItems: 'center', justifyContent: 'center', ...shadowStrong },
});
