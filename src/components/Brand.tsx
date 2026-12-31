import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { colors, shadowStrong } from '../theme';
import { Hero } from './Hero';
import { Icon } from './Icon';
import { Pulse } from './Pulse';
import { Text } from './ui';

const Logo = ({ size }: { size: number }) => (
  <LinearGradient colors={['#FFFFFF', '#E3EEE8']} style={[styles.logo, { width: size, height: size, borderRadius: size * 0.33 }]}>
    <Icon name="kidney" size={Math.round(size * 0.62)} />
  </LinearGradient>
);

/** The name of the app. `big` is the welcome panel, the other one leaves room for the number keys. */
export function Brand({ title, sub, big }: { title: string; sub: string; big?: boolean }) {
  if (big) {
    return (
      <Hero style={styles.hero}>
        <Pulse size={92} color="#FFFFFF"><Logo size={92} /></Pulse>
        <View style={styles.words}>
          <Text accessibilityRole="header" variant="display" color="#FFFFFF" center>{title}</Text>
          <Text color={colors.onDeep} center style={styles.sub}>{sub}</Text>
        </View>
      </Hero>
    );
  }
  return (
    <View style={styles.wrap}>
      <Logo size={76} />
      <Text accessibilityRole="header" variant="title" center>{title}</Text>
      <Text color={colors.soft} center style={styles.sub}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingTop: 40, paddingBottom: 30, gap: 26 },
  words: { alignItems: 'center', gap: 8 },
  wrap: { alignItems: 'center', gap: 10, paddingTop: 18, paddingBottom: 4 },
  logo: { alignItems: 'center', justifyContent: 'center', ...shadowStrong },
  sub: { fontSize: 16, lineHeight: 23, paddingHorizontal: 10 },
});
