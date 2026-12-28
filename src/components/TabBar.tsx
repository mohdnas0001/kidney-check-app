import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { followUpList } from '../domain/followUp';
import { useApp } from '../store';
import { colors, shadowStrong } from '../theme';
import { Line, type LineName } from './Icon';
import { Orb } from './Orb';
import { go, Press } from './ui';

const TABS: Record<string, { icon: LineName; label: string }> = {
  queue: { icon: 'queue', label: 'Queue' },
  'follow-up': { icon: 'follow', label: 'Follow-up' },
  today: { icon: 'day', label: 'Today' },
};

const WIDE = 92;
const NARROW = 60;

function Tab({ on, icon, label, dot, onPress }: { on: boolean; icon: LineName; label: string; dot: boolean; onPress: () => void }) {
  const w = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    w.value = withSpring(on ? 1 : 0, { duration: 380, dampingRatio: 0.82 });
  }, [on, w]);
  const box = useAnimatedStyle(() => ({ width: NARROW + (WIDE - NARROW) * w.value }));
  const fill = useAnimatedStyle(() => ({ opacity: w.value }));
  return (
    <Animated.View style={box}>
      <Press accessibilityRole="tab" accessibilityLabel={label} aria-selected={on} onPress={onPress} style={styles.tab}>
        <Animated.View style={[styles.active, fill]} />
        <View style={styles.icon}><Line name={icon} size={24} color={on ? '#FFFFFF' : colors.ink} /></View>
        {dot && !on ? <View style={styles.dot} /> : null}
      </Press>
    </Animated.View>
  );
}

/** The floating pill from the reference designs, with the round scan button beside it. */
export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const appointments = useApp((s) => s.appointments);
  const people = useApp((s) => s.people);
  const contacts = useApp((s) => s.contacts);
  const [today] = useState(() => Date.now());
  const late = followUpList(appointments, people, contacts, today).some((f) => f.group === 'missed');

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
      <LinearGradient pointerEvents="none" colors={['rgba(222,227,224,0)', 'rgba(218,223,220,0.96)']} style={StyleSheet.absoluteFill} />
      <View style={styles.pill}>
        <BlurView intensity={40} tint="light" style={styles.blur} />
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
      <Press accessibilityRole="button" accessibilityLabel="Scan a card or add a person" onPress={() => go('/scan')} style={styles.scan}>
        <Orb size={72} icon="scan" iconSize={28} />
      </Press>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 34, flexDirection: 'row', justifyContent: 'center', gap: 16 },
  pill: { flexDirection: 'row', gap: 2, padding: 5, borderRadius: 36, borderWidth: 1, borderColor: colors.white, backgroundColor: 'rgba(251,252,251,0.86)', ...shadowStrong },
  blur: { ...StyleSheet.absoluteFill, borderRadius: 36, overflow: 'hidden' },
  tab: { height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  active: { ...StyleSheet.absoluteFill, borderRadius: 30, backgroundColor: colors.ink },
  dot: { position: 'absolute', top: 15, right: 16, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.red, borderWidth: 1.5, borderColor: colors.inner },
  scan: { borderRadius: 36 },
  icon: { zIndex: 1 },
});
