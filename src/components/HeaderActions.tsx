import { StyleSheet, View } from 'react-native';
import { unreadCount } from '../domain/notificationPlan';
import { useApp } from '../store';
import { fonts } from '../theme';
import { Icon } from './Icon';
import { go, RoundButton, Text } from './ui';

/** The top of the three main screens: where the worker is, the bell and the settings. */
export function MainBar() {
  const unread = useApp((s) => unreadCount(s.notifications));
  const place = useApp((s) => s.info?.places.find((p) => p.id === s.day?.placeId)?.name);
  return (
    <View style={styles.bar}>
      <View><Icon name="pin" size={19} /></View>
      <Text numberOfLines={1} style={styles.place}>{place ?? 'No place chosen'}</Text>
      <RoundButton icon="bell" label="Alerts" badge={unread} onPress={() => go('/notifications')} />
      <RoundButton icon="gear" label="Settings" onPress={() => go('/settings')} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 2 },
  place: { flex: 1, minWidth: 0, fontFamily: fonts.medium, fontSize: 14.5, lineHeight: 19 },
});
