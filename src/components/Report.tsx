import { StyleSheet, View } from 'react-native';
import { fonts, radius, tones, type Report as Tone } from '../theme';
import { Line, type LineName } from './Icon';
import { Text } from './ui';

const signs: Record<Tone, LineName> = { green: 'check', amber: 'mark', red: 'mark' };

/** The answer of the screen. The sign and the words say the same as the colour, so nobody needs to see the colour. */
export function Report({ title, sub, tone = 'green', mark }: { title: string; sub: string; tone?: Tone; mark?: LineName }) {
  const t = tones[tone];
  return (
    <View style={[styles.panel, { backgroundColor: t.bg }]}>
      <View style={styles.words}>
        <Text color={t.fg} style={styles.title}>{title}</Text>
        <Text color={t.fg} style={styles.sub}>{sub}</Text>
      </View>
      <View style={[styles.sign, { backgroundColor: t.fg }]}><Line name={mark ?? signs[tone]} size={20} color="#FFFFFF" width={2.2} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: radius.card, paddingLeft: 18, paddingRight: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  words: { flex: 1, minWidth: 0, gap: 4 },
  title: { fontFamily: fonts.head, fontSize: 25, lineHeight: 30, letterSpacing: -0.8 },
  sub: { fontSize: 14.5, lineHeight: 20 },
  sign: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
