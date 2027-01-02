import { Pressable, StyleSheet, View } from 'react-native';
import { MainBar } from '../../../components/HeaderActions';
import { ageText } from '../../../components/person';
import { Avatar, Button, Card, Chip, go, Header, IconText, Row, Screen, Shortcut, Text } from '../../../components/ui';
import { isOpen, MAX_OPEN, needYou, queue, type QueueEntry } from '../../../domain/flow';
import { bookingLabel } from '../../../domain/rules';
import { clock, countdown, isSameDay, headDate, plural } from '../../../domain/time';
import type { Person } from '../../../domain/types';
import { useNow } from '../../../hooks/useNow';
import { openVisitStep } from '../../../hooks/visitFlow';
import { isOffline, useApp } from '../../../store';
import { colors, space } from '../../../theme';

/** The one person to go to now, with the one thing to do. Light blue means now, white means there is still time, red means danger. */
function NextPerson({ entry: { visit, step }, person, now }: { entry: QueueEntry; person: Person; now: number }) {
  const waiting = step.until !== undefined;
  const red = step.tone === 'red';
  const look = red ? styles.nextRed : waiting ? styles.nextWaiting : null;
  const ink = red ? colors.onRed : waiting ? colors.ink : colors.ink;
  const quiet = red ? colors.onRedSoft : waiting ? colors.soft : colors.skyInk;
  // A finished urine test can only be read for a few minutes, so the time left is shown.
  const closes = step.key === 'urine' && visit.urineExpiresAt ? `${countdown(visit.urineExpiresAt - now)} left` : null;
  const label = waiting ? `Back in ${countdown((step.until ?? now) - now)}` : step.label;
  const open = () => openVisitStep(visit.id);
  return (
    <View style={[styles.next, look]}>
      <Pressable accessible={false} focusable={false} onPress={open} style={styles.who}>
        <View style={styles.tagRow}>
          <Text variant="label" color={quiet} style={styles.flex}>{waiting ? 'First to be ready' : red ? 'Go to this person now' : 'Next person'}</Text>
          {closes ? <IconText icon="clock" size={16} variant="label" weight="semi" maxFontSizeMultiplier={1.2} color={ink} style={styles.time}>{closes}</IconText> : null}
        </View>
        <Text variant="title" color={ink} numberOfLines={2}>{person.name}</Text>
        <Text variant="body" color={quiet}>{step.detail}</Text>
      </Pressable>
      <Button title={label} label={`${person.name}, ${step.detail}, ${label}`} kind={red ? 'onRed' : waiting ? 'light' : 'main'} onPress={open} />
    </View>
  );
}

/** One small bar for each of the places in the queue. */
const Places = ({ used }: { used: number }) => (
  <View accessible accessibilityLabel={`${used} of ${MAX_OPEN} open`} style={styles.places}>
    <View style={styles.placeBars}>{Array.from({ length: MAX_OPEN }, (_, i) => <View key={i} style={[styles.place, i < used ? styles.placeOn : null]} />)}</View>
    <Text variant="small">{`${used} of ${MAX_OPEN} open`}</Text>
  </View>
);

export default function Queue() {
  const now = useNow();
  const { people, visits, appointments, outbox } = useApp();
  const offline = useApp(isOffline);
  const person = (id: string) => people.find((p) => p.id === id);

  const open = queue(visits, now).filter((e) => person(e.visit.personId));
  const waiting = needYou(open);
  const openIds = new Set(open.map((e) => e.visit.appointmentId));
  const expected = appointments.filter((a) => a.status === 'booked' && isSameDay(a.at, now) && !openIds.has(a.id)).sort((a, b) => a.at - b.at);
  const title = waiting > 0 ? `${plural(waiting, 'person needs', 'people need')} you` : open.length > 0 ? 'Everyone is waiting' : 'The queue is empty';
  const [first, ...others] = open;
  const next = first ? person(first.visit.personId) : undefined;

  return (
    <Screen tabs still={2}>
      <MainBar />
      <View style={styles.hello}>
        <Header title={title} second={headDate(now)} />
        {offline || outbox.length > 0 ? (
          <View style={styles.chips}>
            {offline ? <Chip tone="amber">No internet</Chip> : null}
            {outbox.length > 0 ? <Chip tone="amber" label="See records not sent" onPress={() => go('/today')}>{`${outbox.length} not sent yet`}</Chip> : null}
          </View>
        ) : null}
      </View>

      {first && next ? <NextPerson key={first.visit.id} entry={first} person={next} now={now} /> : (
        <View style={styles.empty}>
          <Button title="Scan or add a person" icon="scan" onPress={() => go('/scan')} />
          <View style={styles.tiles}>
            <Shortcut icon="personAdd" label="New person" onPress={() => go('/matches')} />
            <Shortcut icon="follow" label="Follow-up" onPress={() => go('/follow-up')} />
            <Shortcut icon="help" label="How to use" onPress={() => go('/settings/help')} />
          </View>
        </View>
      )}

      {others.length > 0 ? (
        <Card title="Also here" right={<Places used={visits.filter(isOpen).length} />}>
          {others.map(({ visit, step }) => {
            const p = person(visit.personId);
            if (!p) return null;
            const label = step.until === undefined ? step.label : countdown(step.until - now);
            return (
              <Row
                key={visit.id} left={<Avatar name={p.name} />} title={p.name} sub={step.detail}
                label={`${p.name}, ${step.detail}, ${label}`} right={<Chip tone={step.tone}>{label}</Chip>} onPress={() => openVisitStep(visit.id)}
              />
            );
          })}
        </Card>
      ) : null}

      {expected.length > 0 ? (
        <Card title="Expected back today">
          {expected.map((a) => {
            const p = person(a.personId);
            return p ? (
              <Row key={a.id} icon={a.kind === 'bp' ? 'cuff' : a.kind === 'urine' ? 'cup' : 'hospital'} title={p.name} sub={bookingLabel[a.kind]} right={clock(a.at)} onPress={() => go(`/person/${p.id}`)} label={`${p.name}, ${ageText(p)}, ${bookingLabel[a.kind]}, ${clock(a.at)}`} />
            ) : null;
          })}
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  hello: { gap: 2, paddingBottom: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingBottom: 6 },
  next: { borderRadius: 28, backgroundColor: colors.sky, padding: 6, gap: 16 },
  nextRed: { backgroundColor: colors.redDeep },
  nextWaiting: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  who: { gap: 2, paddingHorizontal: space.inset, paddingTop: 10 },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 4 },
  time: { gap: 6 },
  empty: { gap: 12, paddingTop: 2 },
  tiles: { flexDirection: 'row', gap: 8 },
  places: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  placeBars: { flexDirection: 'row', gap: 3 },
  place: { width: 3, height: 14, borderRadius: 2, backgroundColor: colors.mute },
  placeOn: { backgroundColor: colors.ink },
});
