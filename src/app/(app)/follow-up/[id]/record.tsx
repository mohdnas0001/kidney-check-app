import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Field, PickList, Segmented, type Option } from '../../../../components/form';
import { firstName, Who } from '../../../../components/person';
import { PlayButton } from '../../../../components/PlayButton';
import { Button, Card, Chip, goBack, Header, Hint, Note, Screen } from '../../../../components/ui';
import { bookingDays } from '../../../../domain/rules';
import { atHour, dayMonth, longDate, weekday } from '../../../../domain/time';
import type { ContactResult, ContactType } from '../../../../domain/types';
import { success } from '../../../../services/haptics';
import { useApp, usePerson } from '../../../../store';

const results: Record<ContactType, Option<ContactResult>[]> = {
  call: [
    { value: 'willCome', label: 'Will come, choose a new date' },
    { value: 'noAnswer', label: 'No answer' },
    { value: 'phoneOff', label: 'Phone is off' },
    { value: 'wrongNumber', label: 'Wrong number' },
    { value: 'refused', label: 'Refused' },
    { value: 'moved', label: 'Moved away' },
  ],
  visit: [
    { value: 'willCome', label: 'Will come, choose a new date' },
    { value: 'notHome', label: 'Not at home' },
    { value: 'refused', label: 'Refused' },
    { value: 'moved', label: 'Moved away' },
    { value: 'notFound', label: 'Could not be found' },
  ],
};

export default function RecordContact() {
  const { id, type: given } = useLocalSearchParams<{ id: string; type?: ContactType }>();
  const appointment = useApp((s) => s.appointments.find((a) => a.id === id));
  const person = usePerson(appointment?.personId);
  const addContact = useApp((s) => s.addContact);
  const [type, setType] = useState<ContactType>(given === 'visit' ? 'visit' : 'call');
  const [result, setResult] = useState<ContactResult | null>(null);
  const [note, setNote] = useState('');
  const [days] = useState(() => bookingDays(atHour(Date.now(), 0, 9), 1));
  const [day, setDay] = useState(days[0]);
  if (!appointment || !person) return <Redirect href="/follow-up" />;

  const save = () => {
    if (!result) return;
    addContact({ personId: person.id, appointmentId: appointment.id, type, result, note: note.trim() }, result === 'willCome' ? day : undefined);
    success();
    goBack('/follow-up');
  };

  return (
    <Screen footer={<Button title={result === 'willCome' ? `Save for ${dayMonth(day)}` : 'Save'} disabled={!result} onPress={save} />}>
      <Header title={`Contact ${firstName(person)}`} back={`/follow-up/${id}`} />
      <Who person={person} />
      <Hint>Ask for the card number first. Do not say what the visit is about until you know who is speaking.</Hint>
      <PlayButton ids={['callOpening', 'callMissed']} title="Play what to say" />
      <Card pad={6}>
        <Segmented label="Type of contact" options={[{ value: 'call', label: 'Call' }, { value: 'visit', label: 'Home visit' }]} value={type} onChange={(t) => { setType(t); setResult(null); }} />
      </Card>
      <Card title="What happened?"><PickList options={results[type]} value={result} onChange={setResult} /></Card>
      {result === 'willCome' ? (
        <Card title={`New date: ${longDate(day)}`} pad={10}>
          <View style={styles.days}>
            {days.map((d) => <Chip key={d} tone={d === day ? 'main' : 'grey'} label={longDate(d)} onPress={() => setDay(d)}>{`${weekday(d).slice(0, 3)} ${new Date(d).getDate()}`}</Chip>)}
          </View>
        </Card>
      ) : null}
      {result === 'refused' ? <Note tone="amber">The app stops following up. The person can come back at any time.</Note> : null}
      <Card title="Notes" pad={10}><Field label="Only what helps the next visit" value={note} onChangeText={setNote} placeholder="Needs help with transport" /></Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ days: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } });
