import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';
import { Logo } from './Logo';
import { Text } from './ui';

/** The logo and the name of the app. `big` is the welcome size, the other one leaves room for the number keys. */
export function Brand({ title, sub, big }: { title: string; sub: string; big?: boolean }) {
  return (
    <View style={[styles.wrap, big ? styles.big : null]}>
      <Logo size={big ? 60 : 52} />
      <Text accessibilityRole="header" variant={big ? 'display' : 'title'} center={!big}>{title}</Text>
      <Text color={colors.soft} center={!big}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 10, paddingTop: 10, paddingBottom: 6 },
  big: { alignItems: 'flex-start', paddingTop: 22, paddingBottom: 14, paddingHorizontal: 2 },
});
