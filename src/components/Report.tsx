import { StyleSheet, View } from 'react-native';
import { radius, space, tones, type Report as Tone } from '../theme';
import { Icon, type IconName } from './Icon';
import { Text } from './ui';

const signs: Record<Tone, IconName> = { green: 'check', amber: 'alert', red: 'alert' };

/** The answer of the screen. The sign and the words say the same as the colour, so nobody needs to see the colour. */
export function Report({ title, sub, tone = 'green', mark }: { title: string; sub: string; tone?: Tone; mark?: IconName }) {
  const t = tones[tone];
  return (
    <View style={[styles.panel, { backgroundColor: t.bg }]}>
      <View style={styles.words}>
        <Text variant="title" color={t.fg}>{title}</Text>
        <Text variant="label" color={t.fg}>{sub}</Text>
      </View>
      <View style={[styles.sign, { backgroundColor: t.fg }]}><Icon name={mark ?? signs[tone]} color="#FFFFFF" /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: radius.card, padding: space.card + space.inset, flexDirection: 'row', alignItems: 'center', gap: 12 },
  words: { flex: 1, minWidth: 0, gap: 4 },
  sign: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
