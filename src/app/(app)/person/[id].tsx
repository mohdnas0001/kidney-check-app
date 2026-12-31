import { Redirect, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { PersonChips } from '../../../components/person';
import { BpScale, Scale } from '../../../components/Scale';
import { Avatar, Button, Card, Chip, Divider, go, Header, Note, Row, Screen, Text } from '../../../components/ui';
import { canOpenMore, isOpen, MAX_OPEN } from '../../../domain/flow';
import { bookingLabel, classifyBp, classifyUrine, round1 } from '../../../domain/rules';
import { SCALES } from '../../../domain/scales';
import { dayMonth, isSameDay, startOfDay } from '../../../domain/time';
import { RISK_QUESTIONS, type RiskQuestion } from '../../../domain/types';
import type { IconName } from '../../../components/Icon';
import { useNow } from '../../../hooks/useNow';
import { openVisitStep, toNextStep } from '../../../hooks/visitFlow';
import { useApp, usePerson } from '../../../store';

const riskRows: Record<RiskQuestion, { icon: IconName; label: string }> = {
  highBloodPressure: { icon: 'cuff', label: 'High blood pressure' },
  diabetes: { icon: 'drop', label: 'Diabetes' },
  familyKidneyDisease: { icon: 'family', label: 'Kidney disease in the family' },
  ownKidneyProblem: { icon: 'kidney', label: 'Past kidney problem' },
  heartDiseaseOrStroke: { icon: 'heart', label: 'Heart disease or stroke' },
};
const answerText = { yes: 'Yes', no: 'No', unsure: 'Does not know' };

export default function PersonSummary() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = usePerson(id);
  const { visits, appointments, emergencies, openVisit } = useApp();
  const now = useNow();
  if (!person) return <Redirect href="/queue" />;

  const mine = visits.filter((v) => v.personId === id).sort((a, b) => b.startedAt - a.startedAt);
  const open = mine.find(isOpen);
  const last = mine.find((v) => v.status === 'finished' && (v.bp.length > 0 || v.urine));
  const due = appointments.filter((a) => a.personId === id && a.status === 'booked').sort((a, b) => a.at - b.at);
  const next = due[0];
  const early = next && startOfDay(next.at) > startOfDay(now);
  const answered = RISK_QUESTIONS.filter((q) => person.answers[q] !== undefined);
  const arrival = emergencies.find((e) => e.personId === id && e.closedAt && e.arrival === 'unknown' && !e.refused);
  const room = canOpenMore(visits);
  const lastBp = last?.bp.at(-1);

  const start = () => {
    if (open) openVisitStep(open.id);
    else toNextStep(openVisit(person.id, next && !early ? next.id : undefined));
  };
  const title = open ? 'Continue the visit' : !room ? `${MAX_OPEN} people are open, finish one first` : next && !early ? (next.kind === 'bp' ? 'Start the blood pressure recheck' : next.kind === 'urine' ? 'Start the repeat test' : 'Start the visit') : 'Start a new check';

  return (
    <Screen footer={<Button title={title} disabled={!open && !room} onPress={start} />}>
      <Header title="Person" back="/queue" />
      <Card pad={14}>
        <View style={styles.top}>
          <Avatar name={person.name} size={64} />
          <View style={styles.name}>
            <Text variant="screen">{person.name}</Text>
            <Text variant="small">{`${person.ward} ward`}</Text>
          </View>
          <Chip tone="dark" label="Show card" onPress={() => go(`/card/${person.id}`)}>{person.cardCode}</Chip>
        </View>
        <PersonChips person={person} />
      </Card>
      {arrival ? (
        <Card title="Sent to hospital">
          <Row icon="hospital" title={`Did ${person.name.split(' ')[0]} arrive?`} sub="Call the hospital to check" danger last onPress={() => go(`/emergency/${arrival.id}/arrival`)} />
        </Card>
      ) : null}
      {due.length > 0 ? (
        <Card title="Booked">
          {due.map((a, i) => {
            const today = isSameDay(a.at, now);
            const late = a.at < startOfDay(now);
            return <Row key={a.id} icon={a.kind === 'bp' ? 'cuff' : a.kind === 'urine' ? 'cup' : 'hospital'} title={bookingLabel[a.kind]} sub={a.place} last={i === due.length - 1} right={<Chip tone={late ? 'red' : today ? 'amber' : 'grey'}>{today ? 'Today' : dayMonth(a.at)}</Chip>} />;
          })}
        </Card>
      ) : null}
      {last ? (
        <Card title={`Last tests, ${isSameDay(last.startedAt, now) ? 'today' : dayMonth(last.startedAt)}`}>
          {lastBp ? <Row icon="cuff" title="Blood pressure" sub={classifyBp(lastBp) === 'normal' ? 'No action needed' : 'Raised, so it must be measured again'} right={`${lastBp.systolic}/${lastBp.diastolic}`} last /> : null}
          {lastBp ? <View style={styles.scale}><BpScale reading={lastBp} /></View> : null}
          {lastBp && last.urine ? <Divider /> : null}
          {last.urine ? <Row icon="kit" title="Urine albumin" sub={classifyUrine(last.urine.acr, last.urine.sample) === 'normal' ? 'No action needed' : 'Above 3, so it must be checked again'} right={`${round1(last.urine.acr)} mg/mmol`} last /> : null}
          {last.urine ? <View style={styles.scale}><Scale zones={SCALES.urine} title="Meaning, in mg/mmol" value={last.urine.acr} shown={round1(last.urine.acr)} /></View> : null}
        </Card>
      ) : null}
      {answered.length > 0 ? (
        <Card title="Health questions">
          {answered.map((q, i) => <Row key={q} icon={riskRows[q].icon} title={riskRows[q].label} right={answerText[person.answers[q] ?? 'no']} last={i === answered.length - 1} />)}
        </Card>
      ) : (
        <Note>No health questions answered yet.</Note>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingBottom: 14 },
  name: { flex: 1, minWidth: 0, gap: 2 },
  scale: { paddingHorizontal: 12, paddingTop: 6, paddingBottom: 14 },
});
