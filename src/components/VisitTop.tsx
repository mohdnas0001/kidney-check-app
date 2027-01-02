import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import type { Person } from '../domain/types';
import { colors, radius, space } from '../theme';
import { EASE } from './Motion';
import { ageText } from './person';
import { Avatar, Text } from './ui';

const STAGES = ['Agree', 'Safety', 'Questions', 'Tests', 'Result'] as const;
export type Stage = (typeof STAGES)[number];

function Part({ label, state, share }: { label: Stage; state: 'done' | 'now' | 'next'; share: number }) {
  const w = useSharedValue(state === 'done' ? 1 : 0);
  useEffect(() => {
    w.value = withTiming(state === 'done' ? 1 : state === 'now' ? share : 0, { duration: 520, easing: EASE });
  }, [state, share, w]);
  const fill = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View style={[styles.part, label === 'Questions' ? styles.partWide : null]}>
      <View style={styles.bar}><Animated.View style={[styles.fill, fill]} /></View>
      <Text variant="tiny" weight={state === 'now' ? 'semi' : 'medium'} maxFontSizeMultiplier={1.1} numberOfLines={1} color={state === 'now' ? colors.ink : colors.soft}>{label}</Text>
    </View>
  );
}

interface Props {
  person: Person;
  stage: Stage;
  /** How much of this step is finished, from 0 to 1. */
  share?: number;
  sub?: string;
}

/** Who the visit is for and how far it is. It stays the same on every step, so two people are never mixed up. */
export function VisitTop({ person, stage, share = 0.5, sub }: Props) {
  const at = STAGES.indexOf(stage);
  return (
    <View style={styles.panel}>
      <View style={styles.who}>
        <Avatar name={person.name} />
        <View style={styles.words}>
          <Text variant="strong" numberOfLines={1}>{person.name}</Text>
          <Text variant="small">{sub ?? ageText(person)}</Text>
        </View>
        <View style={styles.code}><Text variant="tiny" weight="semi" maxFontSizeMultiplier={1.2}>{person.cardCode}</Text></View>
      </View>
      <View accessibilityRole="progressbar" accessibilityLabel={`Step ${at + 1} of ${STAGES.length}, ${stage}`} aria-valuemin={1} aria-valuemax={STAGES.length} aria-valuenow={at + 1} style={styles.parts}>
        {STAGES.map((s, i) => <Part key={s} label={s} state={i < at ? 'done' : i === at ? 'now' : 'next'} share={share} />)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: colors.white, borderRadius: radius.card, borderWidth: 1, borderColor: colors.line, padding: space.card + space.inset - 1, gap: 14 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  words: { flex: 1, minWidth: 0 },
  code: { borderRadius: 8, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 8, paddingVertical: 4 },
  parts: { flexDirection: 'row', gap: 4 },
  part: { flex: 1, minWidth: 0, gap: 5 },
  partWide: { flex: 1.32 },
  bar: { height: 3, borderRadius: 2, backgroundColor: colors.track, overflow: 'hidden' },
  fill: { height: 3, borderRadius: 2, backgroundColor: colors.blue },
});
