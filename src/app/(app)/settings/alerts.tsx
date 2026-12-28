import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Toggle } from '../../../components/form';
import type { IconName } from '../../../components/Icon';
import { categoryIcon } from '../../../components/notificationIcons';
import { Card, Chip, Header, Note, Press, Row, Screen, Text } from '../../../components/ui';
import type { NotificationCategory } from '../../../domain/types';
import { chime } from '../../../services/chime';
import { askAlertPermission, askExactPermission, forgetPlannedAlerts, readAlertPermission, readExactPermission, type AlertPermission, type ExactPermission } from '../../../services/notifications';
import { useApp } from '../../../store';
import { colors } from '../../../theme';

const kinds: { key: NotificationCategory; title: string; sub: string }[] = [
  { key: 'emergency', title: 'Emergencies', sub: 'Always on' },
  { key: 'timers', title: 'Timers', sub: 'Rest finished, test ready, test about to expire' },
  { key: 'followUp', title: 'Follow-up', sub: 'Calls, home visits and people expected' },
  { key: 'records', title: 'Records not sent', sub: 'When records wait for more than 4 hours' },
  { key: 'supplies', title: 'Supplies', sub: 'When tests, cups or cards are low' },
];
const hour = (h: number) => `${String(h).padStart(2, '0')}:00`;

function Hours({ label, value, onChange }: { label: string; value: number; onChange: (h: number) => void }) {
  const step = (by: number) => onChange((value + by + 24) % 24);
  const button = (text: string, by: number, name: string) => (
    <Press accessibilityRole="button" accessibilityLabel={name} onPress={() => step(by)} style={styles.step}><Text variant="section">{text}</Text></Press>
  );
  return (
    <View style={styles.hours}>
      <Text variant="small">{label}</Text>
      <View style={styles.stepper}>
        {button('−', -1, `${label}, one hour earlier`)}
        <Text variant="section" style={styles.time}>{hour(value)}</Text>
        {button('+', 1, `${label}, one hour later`)}
      </View>
    </View>
  );
}

export default function AlertSettings() {
  const s = useApp((st) => st.settings.notifications);
  const update = useApp((st) => st.updateNotifications);
  const [permission, setPermission] = useState<AlertPermission>('unsupported');
  const [exact, setExact] = useState<ExactPermission>('notNeeded');
  useEffect(() => {
    void readAlertPermission().then(setPermission);
    void readExactPermission().then(setExact);
  }, []);

  const phoneRow: { icon: IconName; title: string; sub: string } = { icon: 'phone', title: 'Alerts on this phone', sub: permission === 'granted' ? 'Allowed, also when the app is closed' : permission === 'unsupported' ? 'Work on a phone, not in a browser' : 'Not allowed yet' };
  return (
    <Screen>
      <Header title="Alert settings" back="/settings" />
      <Card>
        <Row
          {...phoneRow}
          right={
            permission === 'granted' ? <Chip tone="green">On</Chip>
            : permission === 'ask' ? <Chip tone="dark" label="Allow alerts" onPress={() => void askAlertPermission().then(setPermission)}>Allow</Chip>
            : permission === 'blocked' ? <Chip tone="amber" label="Open phone settings" onPress={() => void Linking.openSettings()}>Open settings</Chip>
            : <Chip>Browser</Chip>
          }
        />
        {exact === 'notNeeded' ? null : (
          <Row
            icon="clock" title="Timers on the exact minute" sub={exact === 'granted' ? 'Allowed' : 'Without this, a timer alert can come late'}
            right={exact === 'granted' ? <Chip tone="green">On</Chip> : <Chip tone="dark" label="Allow exact timers" onPress={() => void askExactPermission().then(setExact)}>Allow</Chip>}
          />
        )}
        <Row icon="bell" title="All alerts" right={<Toggle label="All alerts" value={s.enabled} onChange={(enabled) => update({ enabled })} />} />
        <Row
          icon="message" title="Sound" sub="Urgent alerts always make a sound" last
          right={<Toggle label="Sound" value={s.sound} disabled={!s.enabled} onChange={(sound) => { forgetPlannedAlerts(); update({ sound }); if (sound) chime('normal'); }} />}
        />
      </Card>
      {s.enabled ? null : <Note tone="red">Every alert is off, also the emergency ones. You will not be called back to a person.</Note>}
      <Card title="Alert me about">
        {kinds.map((k, i) => (
          <Row
            key={k.key} icon={categoryIcon[k.key]} title={k.title} sub={k.sub} last={i === kinds.length - 1}
            right={<Toggle label={k.title} value={s.enabled && (k.key === 'emergency' || s.categories[k.key])} disabled={!s.enabled || k.key === 'emergency'} onChange={(v) => update({ categories: { ...s.categories, [k.key]: v } })} />}
          />
        ))}
      </Card>
      <Card title="Quiet hours">
        <Row icon="moon" title="No normal alerts at night" sub="They wait until morning" last={!s.quietHours} right={<Toggle label="Quiet hours" value={s.quietHours} disabled={!s.enabled} onChange={(quietHours) => update({ quietHours })} />} />
        {s.quietHours ? (
          <View style={styles.range}>
            <Hours label="From" value={s.quietFrom} onChange={(quietFrom) => update({ quietFrom })} />
            <Hours label="Until" value={s.quietTo} onChange={(quietTo) => update({ quietTo })} />
          </View>
        ) : null}
      </Card>
      <Note>Emergencies and running timers always come through. Alerts on the lock screen never show a name or a health detail.</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  range: { flexDirection: 'row', gap: 10, padding: 8 },
  hours: { flex: 1, gap: 6, alignItems: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch', backgroundColor: colors.track, borderRadius: 22, padding: 4 },
  step: { width: 44, height: 44, borderRadius: 18, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  time: { fontVariant: ['tabular-nums'] },
});
