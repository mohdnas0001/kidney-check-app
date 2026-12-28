import { Redirect, useLocalSearchParams } from 'expo-router';
import { QrCode } from '../../../components/QrCode';
import { Button, Card, goBack, Header, Note, Panel, Row, Screen, Text } from '../../../components/ui';
import { bookingLabel } from '../../../domain/rules';
import { longDate } from '../../../domain/time';
import { useApp, usePerson } from '../../../store';

export default function PersonCard() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = usePerson(id);
  const appointments = useApp((s) => s.appointments);
  if (!person) return <Redirect href="/queue" />;
  const booked = appointments.filter((a) => a.personId === id && a.status === 'booked').sort((a, b) => a.at - b.at);

  return (
    <Screen footer={<Button title="Done" onPress={() => goBack('/queue')} />}>
      <Header title="Card" back="/queue" />
      <Panel style={{ alignItems: 'center' }}>
        <QrCode value={person.cardCode} />
        <Text variant="title">{person.cardCode}</Text>
        <Text variant="small" center>{person.name}</Text>
      </Panel>
      {booked.length > 0 ? (
        <Card title="Dates to write on the card">
          {booked.map((a, i) => <Row key={a.id} icon="calendar" title={longDate(a.at)} sub={bookingLabel[a.kind]} last={i === booked.length - 1} />)}
        </Card>
      ) : null}
      <Note>Stick the matching label on the card and on the urine cup. The card shows a code and dates only.</Note>
    </Screen>
  );
}
