import { StyleSheet, View } from 'react-native';
import { Icon } from '../../../../components/Icon';
import { firstName, Who } from '../../../../components/person';
import { PlayButton } from '../../../../components/PlayButton';
import { RingTimer } from '../../../../components/RingTimer';
import { Button, Card, Header, Row, Screen, Text } from '../../../../components/ui';
import { timerLengths } from '../../../../domain/flow';
import { useNow } from '../../../../hooks/useNow';
import { replaceWith, toQueue, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';

export default withVisit(function HighReading({ visit, person }) {
  const now = useNow();
  const startEmergency = useApp((s) => s.startEmergency);
  const lengths = timerLengths(useApp((s) => s.settings.demoTimers));
  const first = visit.bp.at(-1);
  const endsAt = visit.restEndsAt ?? now;
  const done = now >= endsAt;

  return (
    <Screen
      footer={
        <>
          {done ? <Button title="Measure again" onPress={() => replaceWith(`/visit/${visit.id}/blood-pressure`)} /> : <Button title="Help the next person" onPress={toQueue} />}
          <Button title="A danger sign appeared" kind="red" onPress={() => replaceWith(`/emergency/${startEmergency(visit.id, 'dangerSign')}`)} />
        </>
      }
    >
      <Header title="Rest and repeat" back="/queue" />
      <Who person={person} />
      <View style={styles.high}>
        <Icon name="cuff" size={52} />
        <View style={styles.flex}>
          <Text variant="number" color="#A92A24" style={styles.big}>{first ? `${first.systolic}/${first.diastolic}` : ''}</Text>
          <Text variant="small" color="#7E211C">First reading, very high</Text>
        </View>
      </View>
      <View style={styles.ring}><RingTimer label="Rest again" icon="clock" endsAt={endsAt} length={lengths.rest} doneText="Rested" /></View>
      <PlayButton ids={['restNow']} />
      <Card title={`While ${firstName(person)} rests`}>
        <Row icon="person" title="Seated and calm" />
        <Row icon="alert" title="Watch for trouble breathing or confusion" last />
      </Card>
    </Screen>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  high: { backgroundColor: '#FBDFDC', borderRadius: 28, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16, borderWidth: 1, borderColor: '#FFFFFF' },
  big: { fontSize: 40, lineHeight: 46 },
  ring: { flexDirection: 'row', paddingHorizontal: 74 },
});
