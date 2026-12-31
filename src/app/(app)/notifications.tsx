import { StyleSheet, View } from 'react-native';
import { categoryIcon } from '../../components/notificationIcons';
import { Button, Card, Chip, Empty, go, Header, Press, RoundButton, Screen, Text, Tile } from '../../components/ui';
import { unreadCount } from '../../domain/notificationPlan';
import { ago, isSameDay } from '../../domain/time';
import type { AppNotification } from '../../domain/types';
import { useNow } from '../../hooks/useNow';
import { useApp } from '../../store';
import { colors } from '../../theme';

function Item({ item, now, last }: { item: AppNotification; now: number; last: boolean }) {
  const read = useApp((s) => s.readNotification);
  const unread = item.readAt === undefined;
  const urgent = item.urgency === 'urgent' && unread;
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={`${unread ? 'New. ' : ''}${item.title}. ${item.body} ${ago(item.at, now)}`}
      onPress={() => {
        read(item.id);
        go(item.href);
      }}
      style={[styles.item, last ? null : styles.line, unread ? null : styles.read]}
    >
      <Tile icon={categoryIcon[item.category]} />
      <View style={styles.words}>
        <Text variant={unread ? 'strong' : 'body'} color={urgent ? '#A12720' : undefined}>{item.title}</Text>
        <Text variant="small">{item.body}</Text>
        <Text variant="small" style={styles.time}>{ago(item.at, now)}</Text>
      </View>
      {unread ? <View accessibilityElementsHidden style={[styles.dot, urgent ? styles.dotUrgent : null]} /> : null}
    </Press>
  );
}

export default function Notifications() {
  const now = useNow();
  const all = useApp((s) => s.notifications);
  const readAll = useApp((s) => s.readAllNotifications);
  const unread = unreadCount(all);

  const urgent = all.filter((n) => n.urgency === 'urgent' && n.readAt === undefined);
  const rest = all.filter((n) => !urgent.includes(n));
  const sections = [
    { title: 'Urgent', items: urgent },
    { title: 'Today', items: rest.filter((n) => isSameDay(n.at, now)) },
    { title: 'Earlier', items: rest.filter((n) => !isSameDay(n.at, now)) },
  ].filter((s) => s.items.length > 0);

  return (
    <Screen footer={unread > 0 ? <Button title="Mark all as read" kind="light" icon="check" onPress={readAll} /> : null}>
      <Header title="Alerts" back="/queue" right={<RoundButton icon="gear" label="Alert settings" onPress={() => go('/settings/alerts')} />} />
      {sections.length === 0 ? <Card><Empty icon="bell" title="No alerts yet" body="Finished timers, emergencies and calls to make will show here." /></Card> : null}
      {sections.map((s) => (
        <Card key={s.title} title={s.title} right={s.title === 'Urgent' ? <Chip tone="red">{s.items.length}</Chip> : null}>
          {s.items.map((n, i) => <Item key={n.id} item={n} now={now} last={i === s.items.length - 1} />)}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingLeft: 6, paddingRight: 10 },
  line: { borderBottomWidth: 1, borderBottomColor: colors.line },
  read: { opacity: 0.62 },
  words: { flex: 1, minWidth: 0, gap: 1 },
  time: { fontSize: 12.5, color: colors.soft },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.sageDark },
  dotUrgent: { backgroundColor: colors.red },
});
