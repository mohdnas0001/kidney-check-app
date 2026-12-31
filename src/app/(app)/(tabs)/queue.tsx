import { StyleSheet, View } from 'react-native';
import { HeaderActions } from '../../../components/HeaderActions';
import { Hero } from '../../../components/Hero';
import { Icon, Line } from '../../../components/Icon';
import { ageText } from '../../../components/person';
import { Avatar, Button, Card, Chip, go, Header, Row, Screen, Text } from '../../../components/ui';
import { isOpen, MAX_OPEN, needYou, queue, type QueueEntry } from '../../../domain/flow';
import { bookingLabel } from '../../../domain/rules';
import { clock, countdown, isSameDay, longDate, plural } from '../../../domain/time';
import type { Person } from '../../../domain/types';
import { useNow } from '../../../hooks/useNow';
import { openVisitStep } from '../../../hooks/visitFlow';
import { isOffline, useApp } from '../../../store';
import { colors, fonts, tabular } from '../../../theme';

/** The one person to go to now, with the one thing to do. */
function NextPerson({ entry: { visit, step }, person, now }: { entry: QueueEntry; person: Person; now: number }) {
  const waiting = step.until !== undefined;
  // A finished urine test can only be read for a few minutes, so the time left is shown.
  const closes = step.key === 'urine' && visit.urineExpiresAt ? `${countdown(visit.urineExpiresAt - now)} left` : null;
  const label = waiting ? `Back in ${countdown((step.until ?? now) - now)}` : step.label;
  return (
    <Hero tone={step.tone === 'red' ? 'red' : 'sage'} label={`${person.name}, ${step.detail}, ${label}`} onPress={() => openVisitStep(visit.id)}>
      <View style={styles.heroHead}>
        <Text variant="small" color="#FFFFFF" style={styles.heroTag}>{waiting ? 'First to be ready' : 'Next person'}</Text>
        {closes ? <View style={styles.heroTime}><Line name="clock" size={15} color="#FFFFFF" width={2.2} /><Text maxFontSizeMultiplier={1.2} color="#FFFFFF" style={styles.heroTimeText}>{closes}</Text></View> : null}
      </View>
      <View style={styles.heroWho}>
        <Avatar name={person.name} size={60} />
        <View style={styles.flex}>
          <Text variant="title" color="#FFFFFF" numberOfLines={2}>{person.name}</Text>
          <Text color={step.tone === 'red' ? '#FFE3E0' : colors.onDeep}>{step.detail}</Text>
        </View>
      </View>
      <View style={styles.heroButton}>
        <Text maxFontSizeMultiplier={1.3} style={styles.heroButtonText}>{label}</Text>
        <Line name="arrow" size={22} color={colors.ink} width={2.2} />
      </View>
    </Hero>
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
  const { people, visits, appointments, outbox, info, day } = useApp();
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
    <Screen tabs>
      <Header title={title} eyebrow={longDate(now)} right={<HeaderActions />} />
      <View style={styles.chips}>
        <View style={styles.at}><Line name="home" size={16} color={colors.sageInk} /><Text style={styles.atText}>{info?.places.find((p) => p.id === day?.placeId)?.name ?? 'No place chosen'}</Text></View>
        {offline ? <Chip tone="amber">No internet</Chip> : null}
        {outbox.length > 0 ? <Chip tone="amber" label="See records not sent" onPress={() => go('/today')}>{`${outbox.length} not sent yet`}</Chip> : null}
      </View>

      {first && next ? <NextPerson entry={first} person={next} now={now} /> : (
        <Hero style={styles.empty}>
          <View style={styles.emptyIcon}><Icon name="card" size={52} /></View>
          <Text variant="screen" color="#FFFFFF" center>Nobody is here yet</Text>
          <Text color={colors.onDeep} center>Scan a card, or add a new person.</Text>
          <Button title="Scan or add a person" icon="scan" kind="light" style={styles.wide} onPress={() => go('/scan')} />
        </Hero>
      )}

      {others.length > 0 ? (
        <Card title="Also here" right={<Places used={visits.filter(isOpen).length} />}>
          {others.map(({ visit, step }, i) => {
            const p = person(visit.personId);
            if (!p) return null;
            const label = step.until === undefined ? step.label : countdown(step.until - now);
            return (
              <Row
                key={visit.id} left={<Avatar name={p.name} />} title={p.name} sub={step.detail} last={i === others.length - 1}
                label={`${p.name}, ${step.detail}, ${label}`} right={<Chip tone={step.tone}>{label}</Chip>} onPress={() => openVisitStep(visit.id)}
              />
            );
          })}
        </Card>
      ) : null}

      {expected.length > 0 ? (
        <Card title="Expected back today">
          {expected.map((a, i) => {
            const p = person(a.personId);
            return p ? (
              <Row key={a.id} icon={a.kind === 'bp' ? 'cuff' : a.kind === 'urine' ? 'cup' : 'hospital'} title={p.name} sub={bookingLabel[a.kind]} right={clock(a.at)} last={i === expected.length - 1} onPress={() => go(`/person/${p.id}`)} label={`${p.name}, ${ageText(p)}, ${bookingLabel[a.kind]}, ${clock(a.at)}`} />
            ) : null;
          })}
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  at: { flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 99, backgroundColor: colors.sageSoft, paddingLeft: 11, paddingRight: 15, paddingVertical: 8 },
  atText: { fontFamily: fonts.semi, fontSize: 13.5, lineHeight: 18, color: colors.sageInk },
  heroHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, minHeight: 28 },
  heroTag: { fontFamily: fonts.semi, fontSize: 14 },
  heroTime: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 99, paddingLeft: 9, paddingRight: 12, paddingVertical: 5, backgroundColor: 'rgba(0,0,0,0.24)' },
  heroTimeText: { fontFamily: fonts.semi, fontSize: 13.5, lineHeight: 18, ...tabular },
  heroWho: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroButton: { minHeight: 56, borderRadius: 28, backgroundColor: '#FFFFFF', paddingLeft: 24, paddingRight: 20, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  heroButtonText: { flex: 1, minWidth: 0, fontFamily: fonts.head, fontSize: 17.5, lineHeight: 23, ...tabular },
  empty: { alignItems: 'center', paddingTop: 28, gap: 10 },
  emptyIcon: { width: 88, height: 88, borderRadius: 30, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  wide: { alignSelf: 'stretch', marginTop: 10 },
  places: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  placeBars: { flexDirection: 'row', gap: 3 },
  place: { width: 7, height: 16, borderRadius: 3.5, backgroundColor: '#D5DEDA' },
  placeOn: { backgroundColor: colors.sageDark },
});
