import { StyleSheet, View } from 'react-native';
import { HeaderActions } from '../../../components/HeaderActions';
import { Button, Card, Chip, go, Header, Hint, Note, Panel, Row, Screen, Text } from '../../../components/ui';
import { isOpen } from '../../../domain/flow';
import { LOW_STOCK } from '../../../domain/notificationPlan';
import { clock, fullDate, isSameDay, plural, startOfDay } from '../../../domain/time';
import { useNow } from '../../../hooks/useNow';
import { useTask } from '../../../hooks/useTask';
import { isOffline, useApp } from '../../../store';
import { colors } from '../../../theme';

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <Panel style={styles.stat}>
      <Text variant="number">{value}</Text>
      <Text variant="small">{label}</Text>
    </Panel>
  );
}

const kinds = { person: 'People', visit: 'Visits', appointment: 'Bookings', contact: 'Calls and home visits', emergency: 'Emergencies' };

export default function Today() {
  const today = startOfDay(useNow());
  const { visits, appointments, emergencies, people, outbox, supplies, lastSyncAt, syncing, sync, contacts } = useApp();
  const offline = useApp(isOffline);
  const { error, run } = useTask();
  const on = (at: number | undefined) => at !== undefined && isSameDay(at, today);

  const tested = visits.filter((v) => on(v.finishedAt) && (v.bp.length > 0 || v.urine)).length;
  const finished = new Set(visits.filter((v) => on(v.finishedAt)).map((v) => v.personId));
  const booked = appointments.filter((a) => a.status === 'booked' && a.at > today && finished.has(a.personId)).length;
  const hospital = emergencies.filter((e) => on(e.startedAt) && !e.refused).length;
  const open = visits.filter(isOpen).length;
  const arrivals = emergencies.filter((e) => e.closedAt && !e.refused && e.arrival !== 'arrived');
  const calls = contacts.filter((c) => on(c.at)).length;
  const low = supplies.urineTests <= LOW_STOCK || supplies.cups <= LOW_STOCK;
  const byKind = Object.entries(kinds).map(([k, label]) => ({ label, n: outbox.filter((o) => o.kind === k).length })).filter((x) => x.n > 0);

  return (
    <Screen tabs>
      <Header title="Today" right={<HeaderActions />} />
      <Hint>{fullDate(today)}</Hint>
      <View style={styles.stats}>
        <Stat value={tested} label="people tested" />
        <Stat value={booked} label="visits booked" />
        <Stat value={hospital} label="sent to hospital" />
      </View>
      <Card title="Records" right={offline ? <Chip tone="amber">No internet</Chip> : null}>
        <Row
          icon="cloud" title={outbox.length > 0 ? `${plural(outbox.length, 'record')} not sent` : 'All records are sent'} last={byKind.length === 0}
          sub={outbox.length > 0 ? 'Safe on this phone' : lastSyncAt ? `Last sent at ${clock(lastSyncAt)}` : undefined}
          right={<Chip tone={outbox.length > 0 ? 'amber' : 'green'}>{syncing ? 'Sending' : outbox.length > 0 ? 'Waiting' : 'Sent'}</Chip>}
        />
        {byKind.map((x, i) => (
          <View key={x.label} style={[styles.kind, i === byKind.length - 1 ? styles.lastKind : null]}>
            <Text variant="small">{x.label}</Text>
            <Text variant="small" color={colors.ink}>{x.n}</Text>
          </View>
        ))}
      </Card>
      {outbox.length > 0 ? <Button title="Send records now" icon="sync" busy={syncing} onPress={() => void run(async () => { await sync(); })} /> : null}
      {error ? <Note tone="red">{error}</Note> : null}
      <Card title="Before you finish">
        {arrivals.map((e) => {
          const p = people.find((x) => x.id === e.personId);
          return p ? <Row key={e.id} icon="hospital" title={`Did ${p.name} arrive?`} sub="Call the hospital today" right={<Chip tone="red">Check</Chip>} onPress={() => go(`/emergency/${e.id}/arrival`)} /> : null;
        })}
        <Row icon="person" title={open > 0 ? `${plural(open, 'person is', 'people are')} still open` : 'Nobody is still open'} sub={open > 0 ? 'Finish or book them' : 'Every visit is finished'} right={open > 0 ? <Chip tone="dark">Queue</Chip> : <Chip tone="green">Done</Chip>} onPress={open > 0 ? () => go('/queue') : undefined} />
        <Row icon="phone" title="Calls and home visits made" right={String(calls)} onPress={() => go('/follow-up')} />
        <Row icon="kit" title="Urine tests left" sub={`${supplies.cups} cups, ${supplies.cards} cards`} last right={<Chip tone={low ? 'amber' : 'green'}>{supplies.urineTests}</Chip>} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, borderRadius: 24, paddingHorizontal: 14, paddingVertical: 16, gap: 6 },
  kind: { flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 64, paddingRight: 14, paddingVertical: 5 },
  lastKind: { paddingBottom: 10 },
});
