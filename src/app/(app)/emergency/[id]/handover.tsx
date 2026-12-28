import { StyleSheet, View } from 'react-native';
import { Segmented, Toggle } from '../../../../components/form';
import { firstName, Who } from '../../../../components/person';
import { Button, Card, Chip, Header, Note, Row, Screen, Text } from '../../../../components/ui';
import { ageOf } from '../../../../domain/rules';
import { clock } from '../../../../domain/time';
import type { Emergency, Person, Visit } from '../../../../domain/types';
import { confirm } from '../../../../services/confirm';
import { success } from '../../../../services/haptics';
import { callNumber } from '../../../../services/phone';
import { toQueue, withEmergency } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';

/** Short facts in the order a doctor needs them. The name is not said on the phone. */
function script(e: Emergency, p: Person, v: Visit | undefined, place: string): string {
  const who = `${p.sex === 'female' ? 'Woman' : 'Man'}, ${ageOf(p.birthYear, Date.now())}.`;
  const bp = v?.bp.at(-1);
  const why =
    e.reason === 'veryHighPressure' && bp
      ? `Blood pressure ${bp.systolic} over ${bp.diastolic}, still very high after a rest.`
      : 'A danger sign today: almost no urine, trouble breathing, or confusion.';
  const known = [
    p.answers.diabetes === 'yes' ? 'diabetes' : null,
    p.answers.highBloodPressure === 'yes' ? 'high blood pressure' : null,
    p.answers.ownKidneyProblem === 'yes' ? 'a past kidney problem' : null,
    p.answers.heartDiseaseOrStroke === 'yes' ? 'heart disease or a stroke' : null,
  ].filter(Boolean);
  return `“${who} ${why}${known.length > 0 ? ` Known: ${known.join(', ')}.` : ''} Now at ${place}.”`;
}

export default withEmergency(function Handover({ emergency: e, person }) {
  const info = useApp((s) => s.info);
  const visit = useApp((s) => s.visits.find((v) => v.id === e.visitId));
  const { updateEmergency, closeEmergency } = useApp.getState();
  const doctor = info?.emergencyContact;
  const ready = e.hospitalTold && e.left && e.transport !== undefined;
  const set = (change: Partial<Emergency>) => updateEmergency(e.id, change);

  const close = () => {
    success();
    closeEmergency(e.id);
    toQueue();
  };
  const refuses = () =>
    confirm(`${firstName(person)} refuses to go?`, 'Explain the danger once more. If the answer is still no, call your supervisor now. This will be recorded.', 'Record and call supervisor', () => {
      closeEmergency(e.id, true);
      toQueue();
      if (info) void callNumber(info.supervisor.phone);
    }, true);
  const toggle = (key: 'accompanied' | 'hospitalTold' | 'left', label: string) => (
    <Toggle label={label} value={e[key]} on="YES" off="NO" onChange={(v) => set({ [key]: v })} />
  );

  return (
    <Screen
      footer={
        <>
          <Button title={ready ? 'Close emergency' : 'Tell the hospital and confirm the person left'} disabled={!ready} onPress={close} />
          <Button title={`${firstName(person)} refuses to go`} kind="light" compact onPress={refuses} />
        </>
      }
    >
      <Header title="Handover" back={`/emergency/${e.id}`} right={doctor ? <Chip tone="red" label={`Call ${doctor.name}`} onPress={() => void callNumber(doctor.phone)}>Call again</Chip> : null} />
      <Who person={person} />
      <Card title="Read this to the doctor" right={<Chip tone="red">{clock(e.startedAt)}</Chip>} pad={14}>
        <Text style={styles.script}>{script(e, person, visit, visit?.place ?? 'the clinic')}</Text>
      </Card>
      <Card title="How is the person going?">
        <View style={styles.segment}>
          <Segmented label="Transport" options={[{ value: 'ambulance', label: 'Ambulance' }, { value: 'car', label: 'Car' }, { value: 'keke', label: 'Keke' }]} value={e.transport ?? null} onChange={(transport) => set({ transport })} />
        </View>
        <Row icon="hospital" title="Hospital has been told" right={toggle('hospitalTold', 'Hospital has been told')} />
        <Row icon="family" title="Someone goes with the person" right={toggle('accompanied', 'Someone goes with the person')} />
        <Row icon="bus" title="The person has left" right={toggle('left', 'The person has left')} last />
      </Card>
      <Note tone="amber">In two hours the app reminds you to check that the person arrived.</Note>
    </Screen>
  );
});

const styles = StyleSheet.create({ script: { fontSize: 17, lineHeight: 25 }, segment: { padding: 6 } });
