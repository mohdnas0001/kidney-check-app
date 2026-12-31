import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';
import { Bubble } from './Bubble';
import { Text } from './ui';

/** The logo and the name of the app. `big` is the welcome size, the other one leaves room for the number keys. */
export function Brand({ title, sub, big }: { title: string; sub: string; big?: boolean }) {
  return (
    <View style={[styles.wrap, big ? styles.big : null]}>
      <Bubble size={big ? 104 : 66} halo={big ? 1.9 : 1.6} />
      <Text accessibilityRole="header" variant={big ? 'display' : 'title'} center>{title}</Text>
      <Text color={colors.soft} center style={styles.sub}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 6, paddingBottom: 4 },
  big: { gap: 8, paddingTop: 6, paddingBottom: 10 },
  sub: { fontSize: 16, lineHeight: 23, paddingHorizontal: 10 },
});
