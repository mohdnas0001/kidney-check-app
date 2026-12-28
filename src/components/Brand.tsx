import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { colors, shadowStrong } from '../theme';
import { Icon } from './Icon';
import { Text } from './ui';

export function Brand({ title, sub }: { title: string; sub: string }) {
  return (
    <View style={styles.wrap}>
      <LinearGradient colors={['#FFFFFF', '#E9F1EC']} style={styles.logo}>
        <Icon name="kidney" size={58} />
      </LinearGradient>
      <Text accessibilityRole="header" variant="title" style={styles.title} center>{title}</Text>
      <Text color={colors.soft} center style={styles.sub}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 12, paddingTop: 26, paddingBottom: 6 },
  logo: { width: 92, height: 92, borderRadius: 30, alignItems: 'center', justifyContent: 'center', ...shadowStrong },
  title: { fontSize: 30, lineHeight: 36, letterSpacing: -0.6 },
  sub: { fontSize: 16, lineHeight: 22, paddingHorizontal: 16 },
});
