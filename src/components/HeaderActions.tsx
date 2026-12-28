import { View } from 'react-native';
import { unreadCount } from '../domain/notificationPlan';
import { useApp } from '../store';
import { go, RoundButton } from './ui';

/** The bell and the settings button, on the three main screens. */
export function HeaderActions() {
  const unread = useApp((s) => unreadCount(s.notifications));
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <RoundButton icon="bell" label="Alerts" badge={unread} onPress={() => go('/notifications')} />
      <RoundButton icon="gear" label="Settings" onPress={() => go('/settings')} />
    </View>
  );
}
