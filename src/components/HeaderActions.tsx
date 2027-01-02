import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { unreadCount } from '../domain/notificationPlan';
import { useApp } from '../store';
import { go, IconText, RoundButton } from './ui';

/** The top of the three main screens: where the worker is, the bell and the settings. */
export function MainBar() {
  const unread = useApp((s) => unreadCount(s.notifications));
  const place = useApp((s) => s.info?.places.find((p) => p.id === s.day?.placeId)?.name);
  // The name of a clinic is long, so a narrow phone shows it one size smaller.
  const narrow = useWindowDimensions().width < 380;
  return (
    <View style={styles.bar}>
      <IconText icon="pin" variant={narrow ? 'label' : 'strong'} weight="semi" numberOfLines={2} style={styles.place}>{place ?? 'No place chosen'}</IconText>
      <RoundButton icon="bell" label="Alerts" badge={unread} onPress={() => go('/notifications')} />
      <RoundButton icon="gear" label="Settings" onPress={() => go('/settings')} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  place: { flex: 1, minWidth: 0 },
});
