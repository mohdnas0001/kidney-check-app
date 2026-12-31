import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { radius, reports, shadow, tones, type Report as Tone } from '../theme';
import { Bubble } from './Bubble';
import type { IconName, LineName } from './Icon';
import { Text } from './ui';

/** A light panel with the answer of the screen, and a glass ball that carries its sign. */
export function Report({ title, sub, tone = 'green', mark, icon }: { title: string; sub: string; tone?: Tone; mark?: LineName; icon?: IconName }) {
  return (
    <LinearGradient colors={reports[tone]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.panel}>
      <View style={styles.words}>
        <Text variant="screen">{title}</Text>
        <Text variant="small" color={tones[tone].fg}>{sub}</Text>
      </View>
      <Bubble size={56} tone={tone} mark={mark} icon={icon} halo={1.6} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: radius.card, borderWidth: 1.5, borderColor: '#FFFFFF', paddingLeft: 20, paddingRight: 12, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12, ...shadow },
  words: { flex: 1, minWidth: 0, gap: 3 },
});
