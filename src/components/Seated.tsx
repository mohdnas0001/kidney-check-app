import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { Sex } from '../domain/types';
import { colors, fonts, radius } from '../theme';
import { Text } from './ui';

const CHECKS = ['Back supported', 'Arm at heart level', 'Feet flat', 'No talking'];

export const SeatedChecks = () => (
  <View style={styles.checks}>
    {CHECKS.map((c, i) => (
      <View key={c} style={styles.check}>
        <View style={styles.tick}><Text maxFontSizeMultiplier={1.1} style={styles.count}>{i + 1}</Text></View>
        <Text style={styles.word}>{c}</Text>
      </View>
    ))}
  </View>
);

const INK = { stroke: colors.ink, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

/** Shows how to sit for a correct blood pressure reading, as a plain line drawing. */
export function Seated({ sex }: { sex: Sex }) {
  return (
    <View style={styles.wrap}>
      <View accessible accessibilityRole="image" accessibilityLabel="A person sits with the back supported, feet flat, and the arm resting on a table at heart level" style={styles.stage}>
        <Svg width="100%" height="100%" viewBox="0 0 320 188">
          <Path d="M24 176H296" {...INK} stroke="#B9C1BD" strokeWidth={1.6} />
          {/* chair and table */}
          <Path d="M68 62V176M68 130H136V176M172 110H292M278 110V176" {...INK} stroke="#8B9590" strokeWidth={3} />
          {/* legs and feet */}
          <Path d="M100 116H150a9 9 0 0 1 9 9V168" {...INK} strokeWidth={17} />
          <Path d="M100 116H150a9 9 0 0 1 9 9V168" {...INK} stroke={colors.white} strokeWidth={12.6} />
          <Path d="M150.5 168h26a5 5 0 0 1 5 7.5h-31z" {...INK} fill={colors.white} />
          {/* body and head */}
          <Path d="M80 128V86a19 19 0 0 1 19-19h5a19 19 0 0 1 19 19v31a11 11 0 0 1-11 11z" {...INK} fill={colors.white} />
          <Circle cx={103} cy={42} r={16} {...INK} fill={colors.white} />
          {sex === 'female'
            ? <Path d="M112 24c-17-7-34 4-34 21 0 11-2 18-4 25 11 7 34 8 46 0-4-3-7-6-8-11-9 1-14-7-14-16s5-14 14-19z" {...INK} fill={colors.white} />
            : <Path d="M86.5 38c0-13 6-18 16.5-18s16.5 5 16.5 13c-10-.5-22 1-33 5z" {...INK} fill={colors.white} />}
          {/* the arm is as high as the heart */}
          <Path d="M20 97H300" stroke={colors.pine} strokeWidth={1.6} strokeDasharray="1.5 6" strokeLinecap="round" />
          <Path d="M101 105c-6-4-8.5-7-8.5-10.3a4.3 4.3 0 0 1 8.5-1 4.3 4.3 0 0 1 8.5 1c0 3.3-2.5 6.3-8.5 10.3z" fill={colors.pine} />
          <Path d="M112 82L148 97H210" {...INK} strokeWidth={15} />
          <Path d="M112 82L148 97H210" {...INK} stroke={colors.white} strokeWidth={10.6} />
          {/* cuff and monitor */}
          <Path d="M124 87L141 94" stroke={colors.ink} strokeWidth={21} />
          <Path d="M140 104c12 17 58-16 94-4" {...INK} strokeWidth={1.8} />
          <Rect x={232} y={72} width={50} height={36} rx={7} {...INK} fill={colors.white} />
          <Path d="M239 88h7l3.5-6 5 12 3.5-6h16" {...INK} stroke={colors.pine} strokeWidth={2} />
          <Path d="M239 101h12" {...INK} strokeWidth={1.8} />
        </Svg>
      </View>
      <SeatedChecks />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12, padding: 6 },
  stage: { aspectRatio: 320 / 188, maxHeight: 200, borderRadius: radius.tile, backgroundColor: colors.tile, paddingHorizontal: 6 },
  checks: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10, paddingHorizontal: 4, paddingVertical: 2 },
  check: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 8 },
  count: { fontFamily: fonts.headBold, fontSize: 12, lineHeight: 16 },
  tick: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.2, borderColor: colors.field, alignItems: 'center', justifyContent: 'center' },
  word: { flex: 1, minWidth: 0, fontFamily: fonts.medium, fontSize: 14, lineHeight: 18 },
});
