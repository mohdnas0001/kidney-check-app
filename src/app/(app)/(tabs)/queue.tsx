import { Pressable, StyleSheet, View } from 'react-native';
import { Bubble } from '../../../components/Bubble';
import { Line } from '../../../components/Icon';
import { ageText } from '../../../components/person';
import { Avatar, Button, Card, Chip, go, RoundButton, Row, Screen, Shortcut, Text } from '../../../components/ui';
import { isOpen, MAX_OPEN, needYou, queue, type QueueEntry } from '../../../domain/flow';
import { unreadCount } from '../../../domain/notificationPlan';
import { bookingLabel } from '../../../domain/rules';
import { clock, countdown, isSameDay, longDate, plural } from '../../../domain/time';
import type { Person } from '../../../domain/types';
import { useNow } from '../../../hooks/useNow';
import { useShort } from '../../../hooks/useShort';
import { openVisitStep } from '../../../hooks/visitFlow';
import { isOffline, useApp } from '../../../store';
import { colors, fonts, radius, shadow, tabular, tones } from '../../../theme';

/** The one person to go to now, with the one thing to do. */
function NextPerson({ entry: { visit, step }, person, now }: { entry: QueueEntry; person: Person; now: number }) {
  const waiting = step.until !== undefined;
  const red = step.tone === 'red';
  // A finished urine test can only be read for a few minutes, so the time left is shown.
  const closes = step.key === 'urine' && visit.urineExpiresAt ? `${countdown(visit.urineExpiresAt - now)} left` : null;
  const label = waiting ? `Back in ${countdown((step.until ?? now) - now)}` : step.label;
  const open = () => openVisitStep(visit.id);
  return (
    <View style={[styles.next, red ? styles.nextRed : null]}>
      <Pressable accessible={false} focusable={false} onPress={open} style={styles.who}>
        <Avatar name={person.name} size={58} />
        <View style={styles.flex}>
          <Text variant="small" color={red ? tones.red.fg : colors.leafInk} style={styles.tag}>{waiting ? 'First to be ready' : 'Next person'}</Text>
          <Text variant="screen" numberOfLines={2}>{person.name}</Text>
          <Text variant="small">{step.detail}</Text>
        </View>
        {closes ? <View style={styles.time}><Line name="clock" size={15} color={tones.amber.fg} width={2.2} /><Text maxFontSizeMultiplier={1.2} color={tones.amber.fg} style={styles.timeText}>{closes}</Text></View> : null}
      </Pressable>
      <Button title={label} label={`${person.name}, ${step.detail}, ${label}`} kind={red ? 'red' : waiting ? 'light' : 'main'} onPress={open} />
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
  const { people, visits, appointments, outbox, info, day } = useApp();
  const offline = useApp(isOffline);
  const unread = useApp((s) => unreadCount(s.notifications));
  const short = useShort();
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
      <View style={styles.bar}>
        <RoundButton icon="bell" label="Alerts" badge={unread} onPress={() => go('/notifications')} />
        <View style={styles.at}><Line name="home" size={16} color={colors.leafDark} width={2.2} /><Text numberOfLines={1} style={styles.atText}>{info?.places.find((p) => p.id === day?.placeId)?.name ?? 'No place chosen'}</Text></View>
        <RoundButton icon="gear" label="Settings" onPress={() => go('/settings')} />
      </View>
      <View style={styles.hello}>
        <Bubble size={short ? 48 : 70} halo={1.8} />
        <Text accessibilityRole="header" variant="display" center>{title}</Text>
        <Text variant="small" center>{longDate(now)}</Text>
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
            <Shortcut icon="person" label="New person" onPress={() => go('/matches')} />
            <Shortcut icon="phone" label="Follow-up" onPress={() => go('/follow-up')} />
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
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  at: { flexShrink: 1, minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderColor: '#FFFFFF', paddingLeft: 13, paddingRight: 17, ...shadow },
  atText: { flexShrink: 1, fontFamily: fonts.semi, fontSize: 14, lineHeight: 18, color: colors.leafInk },
  hello: { alignItems: 'center', gap: 4, marginTop: -6, paddingBottom: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 8, paddingTop: 8 },
  next: { borderRadius: radius.card + 4, backgroundColor: 'rgba(255,255,255,0.86)', borderWidth: 1.5, borderColor: '#FFFFFF', padding: 13, gap: 16, ...shadow },
  nextRed: { backgroundColor: '#FFF1EF', borderColor: '#F8CFCA' },
  who: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  tag: { fontFamily: fonts.semi },
  time: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 99, paddingLeft: 8, paddingRight: 11, paddingVertical: 6, backgroundColor: tones.amber.bg },
  timeText: { fontFamily: fonts.semi, fontSize: 13, lineHeight: 17, ...tabular },
  empty: { gap: 16, paddingTop: 6 },
  tiles: { flexDirection: 'row', gap: 10 },
  places: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  placeBars: { flexDirection: 'row', gap: 3 },
  place: { width: 7, height: 16, borderRadius: 3.5, backgroundColor: '#D7E2DC' },
  placeOn: { backgroundColor: '#7AC665' },
});
