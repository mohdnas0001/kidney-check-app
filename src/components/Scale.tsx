import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { placeOn, SCALES, zoneOf, type Zone } from '../domain/scales';
import type { BpReading } from '../domain/types';
import { colors, fonts, tabular, tones } from '../theme';
import { EASE } from './Motion';
import { Text } from './ui';

interface Props {
  zones: readonly Zone[];
  /** Nothing is marked while this is null. */
  value: number | null;
  title?: string;
  /** The number as the worker knows it, for example "148". */
  shown?: string;
}

const HEIGHT = 30;
/** Space between two marks on the ruler. */
const STEP = 6;

/** The marks of one part of the ruler. Every fifth one is longer. */
function ruler(from: number, to: number): string {
  let d = '';
  for (let i = Math.ceil(from / STEP); i * STEP < to; i++) d += `M${i * STEP + 1} ${HEIGHT}V${HEIGHT - (i % 5 === 0 ? 20 : 13)}`;
  return d;
}

/** A result on a ruler with green, amber and red marks, so the meaning is seen before it is read. */
export function Scale({ zones, value, title, shown }: Props) {
  const at = value === null ? null : placeOn(zones, value);
  const active = value === null ? -1 : zoneOf(zones, value);
  const [width, setWidth] = useState(0);
  const x = useSharedValue(at ?? 0);
  useEffect(() => {
    if (at !== null) x.value = withTiming(at, { duration: 520, easing: EASE });
  }, [at, x]);
  const needle = useAnimatedStyle(() => ({ left: `${x.value * 100}%` }));
  const now = active === -1 ? null : zones[active];
  const part = width / zones.length;

  return (
    <View accessible accessibilityLabel={`${title ? `${title}, ` : ''}${now ? `${shown ?? value}, ${now.label}` : 'no number yet'}`} style={styles.wrap}>
      {title ? (
        <View style={styles.head}>
          <Text variant="small" style={styles.title}>{title}</Text>
          {now ? <Text style={styles.shown}>{shown ? `${shown}  ` : ''}<Text style={styles.word} color={tones[now.tone].fg}>{now.label}</Text></Text> : null}
        </View>
      ) : null}
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={styles.track}>
        {width > 0 ? (
          <Svg width={width} height={HEIGHT}>
            {zones.map((z, i) => <Path key={z.label} d={ruler(i * part, (i + 1) * part)} stroke={tones[z.tone].solid} strokeOpacity={active === i ? 1 : 0.42} strokeWidth={active === i ? 2.2 : 1.5} strokeLinecap="round" />)}
          </Svg>
        ) : null}
        {at === null ? null : <Animated.View style={[styles.needle, needle]}><View style={styles.head2} /></Animated.View>}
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
  pair: { gap: 16 },
  wrap: { gap: 5 },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 },
  title: { fontFamily: fonts.medium },
  shown: { fontFamily: fonts.headBold, fontSize: 15.5, lineHeight: 20 },
  word: { fontFamily: fonts.semi, fontSize: 13.5, lineHeight: 20 },
  track: { height: HEIGHT },
  needle: { position: 'absolute', top: 0, bottom: 0, width: 3, marginLeft: -1.5, borderRadius: 2, backgroundColor: colors.ink, alignItems: 'center', boxShadow: '0px 0px 0px 2px #FFFFFF' },
  head2: { width: 9, height: 9, borderRadius: 5, marginTop: -3, backgroundColor: colors.ink },
  limits: { height: 16 },
  limit: { position: 'absolute', width: 40, marginLeft: -20, fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 16, ...tabular },
});
