import { Redirect, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { FollowTrack } from '../../../../components/FollowTrack';
import { ageText } from '../../../../components/person';
import { Button, Card, Chip, go, Header, Note, RoundButton, Row, Screen, Text } from '../../../../components/ui';
import { FOLLOW_UP, followUpFor } from '../../../../domain/followUp';
import { bookingLabel } from '../../../../domain/rules';
import { clock, dayMonth, longDate, startOfDay } from '../../../../domain/time';
import type { ContactAttempt, ContactResult } from '../../../../domain/types';
import { useNow } from '../../../../hooks/useNow';
import { callNumber } from '../../../../services/phone';
import { useApp, usePerson } from '../../../../store';
import { colors } from '../../../../theme';

const words: Record<ContactResult, string> = {
  willCome: 'said yes to a new date', noAnswer: 'no answer', phoneOff: 'the phone was off', wrongNumber: 'wrong number',
  notHome: 'not at home', refused: 'refused', moved: 'moved away', notFound: 'could not be found',
};
const describe = (c: ContactAttempt) => `${c.type === 'call' ? 'Called' : 'Home visit'}, ${words[c.result]}`;

function Event({ title, sub, color, last }: { title: string; sub: string; color: string; last?: boolean }) {
  return (
    <View style={styles.event}>
      <View style={styles.rail}>
        <View style={[styles.point, { backgroundColor: color }]} />
        {last ? null : <View style={styles.line} />}
      </View>
      <View style={[styles.words, last ? null : styles.gap]}>
        <Text variant="strong">{title}</Text>
        <Text variant="small">{sub}</Text>
      </View>
    </View>
  );
}

export default function History() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const appointment = useApp((s) => s.appointments.find((a) => a.id === id));
  const person = usePerson(appointment?.personId);
  const contacts = useApp((s) => s.contacts);
  const info = useApp((s) => s.info);
  const now = useNow();
  const handToSupervisor = useApp((s) => s.handToSupervisor);
  if (!appointment || !person) return <Redirect href="/follow-up" />;

  const f = followUpFor(appointment, person, contacts, now);
  const mine = contacts.filter((c) => c.appointmentId === id).sort((a, b) => b.at - a.at);
  const missed = f.group === 'missed';
  const missedAt = appointment.missedAt ?? (missed ? appointment.at : undefined);
  const canCall = person.phoneType !== 'none' && !appointment.noContact;
  const record = (type: 'call' | 'visit') => go(`/follow-up/${id}/record?type=${type}`);

  const main =
    f.action === 'homeVisit' ? <Button title="Record a home visit" onPress={() => record('visit')} />
    : f.action === 'supervisor' ? <Button title={`Hand over to ${info?.supervisor.name ?? 'your supervisor'}`} kind="red" onPress={() => { handToSupervisor(appointment.id); if (info) void callNumber(info.supervisor.phone); }} />
    : f.action === 'call' || f.action === 'callAgain' ? <Button title={f.label === 'Call again' ? 'Call again' : 'Call now'} icon="call" onPress={() => { record('call'); void callNumber(person.phone); }} />
    : f.action === 'wait' ? <Button title="Record another contact" kind="light" onPress={() => record('call')} />
    : null;

  return (
    <Screen footer={main}>
      <Header title={person.name} back="/follow-up" right={canCall ? <RoundButton icon="call" label={`Call ${person.name}`} onPress={() => { record('call'); void callNumber(person.phone); }} /> : null} />
      <View style={styles.chips}>
        <Chip>{ageText(person)}</Chip>
        <Chip>{`${person.ward} ward`}</Chip>
        {missed ? <Chip tone="red">{`${f.daysLate} ${f.daysLate === 1 ? 'day' : 'days'} late`}</Chip> : <Chip tone="green">Booked</Chip>}
      </View>
      <Card>
        <Row icon={appointment.kind === 'bp' ? 'cuff' : appointment.kind === 'urine' ? 'cup' : 'hospital'} title={bookingLabel[appointment.kind]} sub={`${appointment.at < startOfDay(now) ? 'Was due' : 'Due'} ${longDate(appointment.at)}, ${clock(appointment.at)}`} last />
      </Card>
      {missed && !appointment.noContact ? (
        <Card title="Calls, home visit, supervisor" pad={10}><FollowTrack big item={f} visited={mine.some((c) => c.type === 'visit')} /></Card>
      ) : null}
      {appointment.noContact ? <Note tone="amber">This person did not agree to calls or visits. Do not contact them.</Note> : null}
      {appointment.handedToSupervisor ? <Note>Your supervisor has this follow-up now.</Note> : null}
      {mine.length > 0 || missed ? (
        <Card title="What has happened" pad={14}>
          {mine.map((c) => <Event key={c.id} title={describe(c)} sub={`${longDate(c.at)}, ${clock(c.at)}${c.note ? `. ${c.note}` : ''}`} color={c.result === 'willCome' ? colors.sageDark : '#C77700'} last={missedAt === undefined && c === mine.at(-1)} />)}
          {missedAt !== undefined ? <Event title="Missed the visit" sub={longDate(missedAt)} color={colors.red} last /> : null}
        </Card>
      ) : null}
      <Card title="To find this person">
        <Row icon="pin" title={person.landmark || 'No landmark saved'} sub={`${person.ward} ward`} last={!appointment.barriers?.transport && !appointment.barriers?.cost && !appointment.barriers?.family} />
        {appointment.barriers?.transport ? <Row icon="bus" title="Transport was a problem" sub="Ask if someone can bring them" last={!appointment.barriers.cost && !appointment.barriers.family} /> : null}
        {appointment.barriers?.cost ? <Row icon="money" title="Cost or missed work was a problem" last={!appointment.barriers.family} /> : null}
        {appointment.barriers?.family ? <Row icon="family" title="Needs family permission or company" last /> : null}
      </Card>
      {missed ? <Note>{`Up to ${FOLLOW_UP.maxCalls} calls in the first week, a home visit from day ${FOLLOW_UP.homeVisitDay}, then the supervisor from day ${FOLLOW_UP.supervisorDay} (${dayMonth(appointment.at + FOLLOW_UP.supervisorDay * 86_400_000)}).`}</Note> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  event: { flexDirection: 'row', gap: 14 },
  rail: { alignItems: 'center', width: 14 },
  point: { width: 14, height: 14, borderRadius: 7, marginTop: 4 },
  line: { flex: 1, width: 2, backgroundColor: '#D5DCD8' },
  words: { flex: 1, minWidth: 0 },
  gap: { paddingBottom: 16 },
});
