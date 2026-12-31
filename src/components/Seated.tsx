import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { Sex } from '../domain/types';
import { colors, fonts } from '../theme';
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

/** Shows how to sit for a correct blood pressure reading. */
export function Seated({ sex }: { sex: Sex }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const paint = (name: string) => `url(#${id}-${name})`;
  const cloth = paint(sex === 'female' ? 'violet' : 'leaf');
  return (
    <View style={styles.wrap}>
      <View accessible accessibilityRole="image" accessibilityLabel="A person sits with the back supported, feet flat, and the arm resting on a table at heart level" style={styles.stage}>
        <Svg width="100%" height="100%" viewBox="0 0 320 188">
          <Defs>
            <LinearGradient id={`${id}-leaf`} x1="0" y1="0" x2="0.4" y2="1"><Stop offset="0" stopColor="#A9DF98" /><Stop offset="1" stopColor="#4B9A48" /></LinearGradient>
            <LinearGradient id={`${id}-violet`} x1="0" y1="0" x2="0.4" y2="1"><Stop offset="0" stopColor="#B4A2F0" /><Stop offset="1" stopColor="#6B53C0" /></LinearGradient>
            <LinearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#E3BE8E" /><Stop offset="1" stopColor="#BD8D55" /></LinearGradient>
            <LinearGradient id={`${id}-blue`} x1="0" y1="0" x2="0.3" y2="1"><Stop offset="0" stopColor="#8FBFF7" /><Stop offset="1" stopColor="#2F6FD0" /></LinearGradient>
            <LinearGradient id={`${id}-skin`} x1="0" y1="0" x2="0.4" y2="1"><Stop offset="0" stopColor="#C98F67" /><Stop offset="1" stopColor="#8A5533" /></LinearGradient>
          </Defs>
          <Ellipse cx={162} cy={179} rx={142} ry={6} fill="#17211C" fillOpacity={0.07} />
          {/* chair */}
          <Rect x={62} y={62} width={11} height={114} rx={5} fill={paint('wood')} />
          <Rect x={62} y={124} width={76} height={11} rx={5} fill={paint('wood')} />
          <Rect x={124} y={130} width={9} height={46} rx={4} fill={paint('wood')} />
          {/* table */}
          <Rect x={176} y={107} width={122} height={10} rx={5} fill={paint('wood')} />
          <Rect x={280} y={114} width={9} height={62} rx={4} fill={paint('wood')} />
          {/* legs and feet */}
          <Path d="M98 117H148a9 9 0 0 1 9 9V168" fill="none" stroke="#33413B" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
          <Rect x={147} y={166} width={34} height={11} rx={5.5} fill="#1F2824" />
          {/* body and head */}
          <Path d="M78 88a22 22 0 0 1 44 0v30a9 9 0 0 1-9 9H87a9 9 0 0 1-9-9z" fill={cloth} />
          <Rect x={95} y={52} width={13} height={18} rx={6} fill="#8A5533" />
          <Circle cx={103} cy={40} r={17} fill={paint('skin')} />
          {sex === 'female' ? (
            <Path d="M104 19c-14 0-23 9-23 23 0 13-3 21-5 29 12 7 33 8 45 1-4-4-8-7-9-12-8 1-13-6-13-14 0-9 5-15 14-17a21 21 0 0 0-9-10z" fill={cloth} />
          ) : (
            <Path d="M86 37c0-13 7-18 17-18s16 6 16 13c-9 0-22 1-33 5z" fill="#F4F7F5" stroke="#C6D0CB" strokeWidth={1.5} />
          )}
          {sex === 'female' ? null : <Path d="M88 33c9-3 20-4 30-4" fill="none" stroke="#4B9A48" strokeWidth={2.5} />}
          {/* level of the heart */}
          <Path d="M112 97H196" stroke={colors.red} strokeWidth={2} strokeDasharray="2 6" strokeLinecap="round" />
          <Path d="M104 104c-6-4-8-7-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 3-2 6-8 10z" fill="#EC5B50" stroke="#FFFFFF" strokeWidth={1.5} />
          {/* arm, cuff and monitor */}
          <Path d="M110 82L146 97" fill="none" stroke={cloth} strokeWidth={15} strokeLinecap="round" />
          <Path d="M150 98H212" fill="none" stroke="#A2683F" strokeWidth={13} strokeLinecap="round" />
          <Path d="M127 89L143 96" fill="none" stroke={paint('blue')} strokeWidth={21} />
          <Path d="M140 104c10 18 60-20 96-6" fill="none" stroke="#4B5650" strokeWidth={2.4} />
          <Rect x={232} y={72} width={50} height={35} rx={8} fill="#FFFFFF" stroke="#C6D0CB" strokeWidth={1.5} />
          <Rect x={238} y={78} width={38} height={18} rx={4} fill="#1F2824" />
          <Path d="M242 88h6l3-6 5 11 3-5h11" fill="none" stroke="#8FF0BC" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          <Circle cx={257} cy={101.5} r={2.2} fill="#54B07C" />
        </Svg>
      </View>
      <SeatedChecks />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10, padding: 6 },
  stage: { aspectRatio: 320 / 188, maxHeight: 200, borderRadius: 18, backgroundColor: '#EEF5F1', paddingHorizontal: 6 },
  checks: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10, paddingHorizontal: 4, paddingVertical: 4 },
  check: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 8 },
  count: { fontFamily: fonts.headBold, fontSize: 12.5, lineHeight: 16, color: colors.leafInk },
  tick: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.leafSoft, alignItems: 'center', justifyContent: 'center' },
  word: { flex: 1, minWidth: 0, fontFamily: fonts.medium, fontSize: 14, lineHeight: 18 },
});
