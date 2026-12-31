import { StyleSheet, View } from 'react-native';
import { unreadCount } from '../domain/notificationPlan';
import { useApp } from '../store';
import { go, IconText, RoundButton } from './ui';

/** The top of the three main screens: where the worker is, the bell and the settings. */
export function MainBar() {
  const unread = useApp((s) => unreadCount(s.notifications));
  const place = useApp((s) => s.info?.places.find((p) => p.id === s.day?.placeId)?.name);
  return (
    <View style={styles.bar}>
      <IconText icon="pin" numberOfLines={1} style={styles.place}>{place ?? 'No place chosen'}</IconText>
      <RoundButton icon="bell" label="Alerts" badge={unread} onPress={() => go('/notifications')} />
      <RoundButton icon="gear" label="Settings" onPress={() => go('/settings')} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  place: { flex: 1, minWidth: 0 },
});
