import { Redirect, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Toggle } from '../../../components/form';
import { PersonChips } from '../../../components/person';
import { BpScale, Scale } from '../../../components/Scale';
import { Avatar, Button, Card, Cell, Chip, go, Header, Note, Row, Screen, Text } from '../../../components/ui';
import { canOpenMore, isOpen, MAX_OPEN } from '../../../domain/flow';
import { bookingLabel, classifyBp, classifyUrine, round1 } from '../../../domain/rules';
import { SCALES } from '../../../domain/scales';
import { dayMonth, isSameDay, startOfDay } from '../../../domain/time';
import { RISK_QUESTIONS, type AgreementKey, type RiskQuestion } from '../../../domain/types';
import type { IconName } from '../../../components/Icon';
import { useNow } from '../../../hooks/useNow';
import { openVisitStep, toNextStep } from '../../../hooks/visitFlow';
import { confirm } from '../../../services/confirm';
import { lastConsent, useApp, usePerson } from '../../../store';

const riskRows: Record<RiskQuestion, { icon: IconName; label: string }> = {
  highBloodPressure: { icon: 'cuff', label: 'High blood pressure' },
  diabetes: { icon: 'drop', label: 'Diabetes' },
  familyKidneyDisease: { icon: 'family', label: 'Kidney disease in the family' },
  ownKidneyProblem: { icon: 'kidney', label: 'Past kidney problem' },
  heartDiseaseOrStroke: { icon: 'heart', label: 'Heart disease or stroke' },
};
const agreements: { key: AgreementKey; icon: IconName; title: string; off: string }[] = [
  { key: 'test', icon: 'kit', title: 'Test and keep the results', off: 'No new test without a yes' },
  { key: 'contact', icon: 'phone', title: 'Calls, visits and messages', off: 'Do not contact this person' },
  { key: 'share', icon: 'hospital', title: 'Share results with the clinic', off: 'Results stay with your team' },
];
const answerText = { yes: 'Yes', no: 'No', unsure: 'Does not know' };

export default function PersonSummary() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = usePerson(id);
  const { visits, appointments, emergencies, openVisit, changeAgreement } = useApp();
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

  const consent = lastConsent(visits, person.id)?.consent;
  // Taking an agreement back is as easy as giving it. Only the first one asks to be sure, because it stops the tests.
  const change = (key: AgreementKey, value: boolean) => {
    const save = () => changeAgreement(person.id, key, value);
    if (key !== 'test' || value) return save();
    confirm('Stop testing this person?', 'An open visit stops now. Results already saved stay until your supervisor handles a request to delete them. Their care at the clinic does not change.', 'Yes, stop', save, true);
  };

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
          <Chip tone="main" label="Show card" onPress={() => go(`/card/${person.id}`)}>{person.cardCode}</Chip>
        </View>
        <PersonChips person={person} />
      </Card>
      {arrival ? (
        <Card title="Sent to hospital">
          <Row icon="hospital" title={`Did ${person.name.split(' ')[0]} arrive?`} sub="Call the hospital to check" danger onPress={() => go(`/emergency/${arrival.id}/arrival`)} />
        </Card>
      ) : null}
      {due.length > 0 ? (
        <Card title="Booked">
          {due.map((a) => {
            const today = isSameDay(a.at, now);
            const late = a.at < startOfDay(now);
            return <Row key={a.id} icon={a.kind === 'bp' ? 'cuff' : a.kind === 'urine' ? 'cup' : 'hospital'} title={bookingLabel[a.kind]} sub={a.place} right={<Chip tone={late ? 'red' : today ? 'amber' : 'grey'}>{today ? 'Today' : dayMonth(a.at)}</Chip>} />;
          })}
        </Card>
      ) : null}
      {last ? (
        <Card title={`Last tests, ${isSameDay(last.startedAt, now) ? 'today' : dayMonth(last.startedAt)}`}>
          {lastBp ? <Row icon="cuff" title="Blood pressure" sub={classifyBp(lastBp) === 'normal' ? 'No action needed' : 'Raised, so it must be measured again'} right={`${lastBp.systolic}/${lastBp.diastolic}`} /> : null}
          {lastBp ? <Cell><BpScale reading={lastBp} /></Cell> : null}
          {last.urine ? <Row icon="kit" title="Urine albumin" sub={classifyUrine(last.urine.acr, last.urine.sample) === 'normal' ? 'No action needed' : 'Above 3, so it must be checked again'} right={`${round1(last.urine.acr)} mg/mmol`} /> : null}
          {last.urine ? <Cell><Scale zones={SCALES.urine} title="Meaning, in mg/mmol" value={last.urine.acr} shown={round1(last.urine.acr)} /></Cell> : null}
        </Card>
      ) : null}
      <Card title="What this person agreed to" right={consent ? <Text variant="small">{dayMonth(consent.at)}</Text> : null}>
        {consent ? agreements.map((a) => (
          <Row key={a.key} icon={a.icon} title={a.title} sub={consent[a.key] ? undefined : a.off} right={<Toggle label={a.title} value={consent[a.key]} on="YES" off="NO" onChange={(v) => change(a.key, v)} />} />
        )) : <Row icon="shield" title="Not asked yet" sub="It is asked before the first test" />}
      </Card>
      {answered.length > 0 ? (
        <Card title="Health questions">
          {answered.map((q) => <Row key={q} icon={riskRows[q].icon} title={riskRows[q].label} right={answerText[person.answers[q] ?? 'no']} />)}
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
});
