import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { placeOn, SCALES, zoneOf, type Zone } from '../domain/scales';
import type { BpReading } from '../domain/types';
import { colors, fonts, tones } from '../theme';
import { Text } from './ui';

interface Props {
  zones: readonly Zone[];
  /** Nothing is marked while this is null. */
  value: number | null;
  title?: string;
  /** The number as the worker knows it, for example "148". */
  shown?: string;
}

/** A result drawn on a green, amber and red bar, so the meaning is seen before it is read. */
export function Scale({ zones, value, title, shown }: Props) {
  const at = value === null ? null : placeOn(zones, value);
  const active = value === null ? -1 : zoneOf(zones, value);
  const x = useSharedValue(at ?? 0);
  useEffect(() => {
    if (at !== null) x.value = withSpring(at, { duration: 520, dampingRatio: 0.8 });
  }, [at, x]);
  const marker = useAnimatedStyle(() => ({ left: `${x.value * 100}%` }));
  const now = active === -1 ? null : zones[active];

  return (
    <View accessible accessibilityLabel={`${title ? `${title}, ` : ''}${now ? `${shown ?? value}, ${now.label}` : 'no number yet'}`} style={styles.wrap}>
      {title ? (
        <View style={styles.head}>
          <Text variant="small" style={styles.title}>{title}</Text>
          {now ? <Text style={styles.shown} color={tones[now.tone].fg}>{shown ? `${shown}  ` : ''}<Text style={styles.word} color={tones[now.tone].fg}>{now.label}</Text></Text> : null}
        </View>
      ) : null}
      <View style={styles.track}>
        {zones.map((z, i) => (
          <View key={z.label} style={[styles.zone, i === 0 ? styles.first : null, i === zones.length - 1 ? styles.last : null, { backgroundColor: active === -1 || active === i ? tones[z.tone].solid : tones[z.tone].bg }, active === -1 ? styles.quiet : null]} />
        ))}
        {at === null || !now ? null : <Animated.View style={[styles.marker, { borderColor: tones[now.tone].fg }, marker]} />}
      </View>
      <View style={styles.limits}>
        {zones.slice(1).map((z, i) => <Text key={z.from} maxFontSizeMultiplier={1.2} style={[styles.limit, { left: `${((i + 1) / zones.length) * 100}%` }]} color={colors.soft} center>{z.from}</Text>)}
      </View>
    </View>
  );
}

/** Both numbers of a blood pressure reading, each on its own bar. */
export function BpScale({ reading }: { reading: Pick<BpReading, 'systolic' | 'diastolic'> | null }) {
  return (
    <View style={styles.pair}>
      <Scale zones={SCALES.top} title="Top number" value={reading?.systolic ?? null} shown={reading ? String(reading.systolic) : undefined} />
      <Scale zones={SCALES.bottom} title="Bottom number" value={reading?.diastolic ?? null} shown={reading ? String(reading.diastolic) : undefined} />
    </View>
  );
}

const styles = StyleSheet.create({
  pair: { gap: 14 },
  wrap: { gap: 7 },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 },
  title: { fontFamily: fonts.medium },
  shown: { fontFamily: fonts.headBold, fontSize: 15.5, lineHeight: 20 },
  word: { fontFamily: fonts.semi, fontSize: 13.5, lineHeight: 20 },
  track: { flexDirection: 'row', gap: 3, height: 12, alignItems: 'stretch' },
  zone: { flex: 1, borderRadius: 3 },
  first: { borderTopLeftRadius: 6, borderBottomLeftRadius: 6 },
  last: { borderTopRightRadius: 6, borderBottomRightRadius: 6 },
  quiet: { opacity: 0.45 },
  marker: { position: 'absolute', top: -5, width: 22, height: 22, marginLeft: -11, borderRadius: 11, borderWidth: 5, backgroundColor: '#FFFFFF', boxShadow: '0px 2px 6px rgba(23,33,28,0.28)' },
  limits: { height: 16 },
  limit: { position: 'absolute', width: 40, marginLeft: -20, fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 16 },
});
