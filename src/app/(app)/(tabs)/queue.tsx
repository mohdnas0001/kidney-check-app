import { StyleSheet, View } from 'react-native';
import { HeaderActions } from '../../../components/HeaderActions';
import { ageText } from '../../../components/person';
import { Avatar, Button, Card, Chip, Empty, go, Header, Row, Screen } from '../../../components/ui';
import { canOpenMore, MAX_OPEN, needYou, queue } from '../../../domain/flow';
import { bookingLabel } from '../../../domain/rules';
import { clock, countdown, isSameDay, plural } from '../../../domain/time';
import { useNow } from '../../../hooks/useNow';
import { openVisitStep } from '../../../hooks/visitFlow';
import { isOffline, useApp } from '../../../store';

export default function Queue() {
  const now = useNow();
  const { people, visits, appointments, outbox, info, day } = useApp();
  const offline = useApp(isOffline);
  const person = (id: string) => people.find((p) => p.id === id);

  const open = queue(visits, now);
  const waiting = needYou(open);
  const openIds = new Set(open.map((e) => e.visit.appointmentId));
  const expected = appointments.filter((a) => a.status === 'booked' && isSameDay(a.at, now) && !openIds.has(a.id)).sort((a, b) => a.at - b.at);
  const title = waiting > 0 ? `${plural(waiting, 'person needs', 'people need')} you` : open.length > 0 ? 'Everyone is waiting on a timer' : 'The queue is empty';

  return (
    <Screen tabs>
      <Header title={title} right={<HeaderActions />} />
      <View style={styles.chips}>
        <Chip>{info?.places.find((p) => p.id === day?.placeId)?.name ?? 'No place chosen'}</Chip>
        {offline ? <Chip tone="amber">No internet</Chip> : null}
        {outbox.length > 0 ? <Chip tone="amber" label="See records not sent" onPress={() => go('/today')}>{`${outbox.length} not sent yet`}</Chip> : null}
      </View>

      <Card title="Now" right={<Chip tone={canOpenMore(visits) ? 'grey' : 'amber'}>{`${open.length} of ${MAX_OPEN} open`}</Chip>}>
        {open.length === 0 ? (
          <Empty icon="person" title="Nobody is here yet" body="Scan a card, or add a new person with the round button." />
        ) : (
          open.map(({ visit, step }, i) => {
            const p = person(visit.personId);
            if (!p) return null;
            const label = step.until === undefined ? step.label : countdown(step.until - now);
            return (
              <Row
                key={visit.id} left={<Avatar name={p.name} />} title={p.name} sub={step.detail} last={i === open.length - 1}
                label={`${p.name}, ${step.detail}, ${label}`} right={<Chip tone={step.tone}>{label}</Chip>} onPress={() => openVisitStep(visit.id)}
              />
            );
          })
        )}
      </Card>

      {expected.length > 0 ? (
        <Card title="Expected back today">
          {expected.map((a, i) => {
            const p = person(a.personId);
            return p ? (
              <Row key={a.id} icon={a.kind === 'bp' ? 'cuff' : 'cup'} title={p.name} sub={bookingLabel[a.kind]} right={clock(a.at)} last={i === expected.length - 1} onPress={() => go(`/person/${p.id}`)} label={`${p.name}, ${ageText(p)}, ${bookingLabel[a.kind]}, ${clock(a.at)}`} />
            ) : null;
          })}
        </Card>
      ) : null}
      {open.length === 0 ? <Button title="Scan or add a person" icon="scan" kind="sage" onPress={() => go('/scan')} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } });
