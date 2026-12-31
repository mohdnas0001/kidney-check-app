import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { followUpList } from '../domain/followUp';
import { useApp } from '../store';
import { colors, fonts, glow, gradients, shadowStrong } from '../theme';
import { Line, type LineName } from './Icon';
import { EASE } from './Motion';
import { Orb } from './Orb';
import { Press } from './Press';
import { go, Text } from './ui';

const TABS: Record<string, { icon: LineName; label: string }> = {
  queue: { icon: 'queue', label: 'Queue' },
  'follow-up': { icon: 'follow', label: 'Follow-up' },
  today: { icon: 'day', label: 'Today' },
};

const WIDTH = 78;
const HEIGHT = 60;
const GAP = 6;

/** The green pill behind the open tab. Its front edge is quicker than its back edge, so it stretches while it moves. */
function Slider({ at }: { at: number }) {
  const front = useSharedValue(at);
  const back = useSharedValue(at);
  useEffect(() => {
    front.set(withTiming(at, { duration: 240, easing: EASE }));
    back.set(withTiming(at, { duration: 460, easing: EASE }));
  }, [at, front, back]);
  const pill = useAnimatedStyle(() => ({
    left: Math.min(front.value, back.value) * (WIDTH + GAP),
    width: WIDTH + Math.abs(front.value - back.value) * (WIDTH + GAP),
  }));
  return <Animated.View style={[styles.slider, pill]}><LinearGradient colors={gradients.leaf} style={styles.sliderFill} /></Animated.View>;
}

function Tab({ on, icon, label, dot, onPress }: { on: boolean; icon: LineName; label: string; dot: boolean; onPress: () => void }) {
  const ink = on ? colors.onLeaf : colors.ink;
  return (
    <Press accessibilityRole="tab" accessibilityLabel={label} aria-selected={on} onPress={onPress} shrink={0.92} style={styles.tab}>
      <View><Line name={icon} size={22} color={ink} width={on ? 2.4 : 2} /></View>
      <Text maxFontSizeMultiplier={1} numberOfLines={1} color={ink} style={styles.word}>{label}</Text>
      {dot && !on ? <View style={styles.dot} /> : null}
    </Press>
  );
}

/** Three raised tabs with the round scan button beside them. */
export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const appointments = useApp((s) => s.appointments);
  const people = useApp((s) => s.people);
  const contacts = useApp((s) => s.contacts);
  const [today] = useState(() => Date.now());
  const late = followUpList(appointments, people, contacts, today).some((f) => f.group === 'missed');

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
      <LinearGradient pointerEvents="none" colors={['rgba(238,242,240,0)', 'rgba(238,242,240,0.96)']} locations={[0, 0.55]} style={StyleSheet.absoluteFill} />
      <View style={styles.tabs}>
        {state.routes.map((r, i) => (TABS[r.name] ? <View key={r.key} style={[styles.back, { left: i * (WIDTH + GAP) }]} /> : null))}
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
      <Press accessibilityRole="button" accessibilityLabel="Scan a card or add a person" onPress={() => go('/scan')} shrink={0.92} style={styles.scan}>
        <Orb size={64} icon="scan" iconSize={27} />
      </Press>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  tabs: { flexDirection: 'row', gap: GAP },
  back: { position: 'absolute', top: 0, width: WIDTH, height: HEIGHT, borderRadius: HEIGHT / 2, backgroundColor: 'rgba(255,255,255,0.92)', borderWidth: 1, borderColor: colors.white, ...shadowStrong },
  slider: { position: 'absolute', top: 0, height: HEIGHT, borderRadius: HEIGHT / 2, ...glow.leaf },
  sliderFill: { ...StyleSheet.absoluteFill, borderRadius: HEIGHT / 2, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.6)' },
  tab: { width: WIDTH, height: HEIGHT, alignItems: 'center', justifyContent: 'center', gap: 2 },
  word: { fontFamily: fonts.semi, fontSize: 12, lineHeight: 15 },
  dot: { position: 'absolute', top: 9, right: 23, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.red, borderWidth: 1.5, borderColor: colors.inner },
  scan: { borderRadius: 32 },
});
