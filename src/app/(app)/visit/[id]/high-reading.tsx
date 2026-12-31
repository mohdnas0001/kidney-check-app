import { StyleSheet, View } from 'react-native';
import { Icon } from '../../../../components/Icon';
import { firstName } from '../../../../components/person';
import { PlayButton } from '../../../../components/PlayButton';
import { RingTimer } from '../../../../components/RingTimer';
import { Button, Card, Header, Row, Screen, Text } from '../../../../components/ui';
import { VisitTop } from '../../../../components/VisitTop';
import { timerLengths } from '../../../../domain/flow';
import { useNow } from '../../../../hooks/useNow';
import { replaceWith, toQueue, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';
import { radius, tones } from '../../../../theme';

export default withVisit(function HighReading({ visit, person }) {
  const now = useNow();
  const startEmergency = useApp((s) => s.startEmergency);
  const lengths = timerLengths(useApp((s) => s.settings.demoTimers));
  const first = visit.bp.at(-1);
  const endsAt = visit.restEndsAt ?? now;
  const done = now >= endsAt;

  return (
    <Screen
      still={2}
      footer={
        <>
          {done ? <Button title="Measure again" onPress={() => replaceWith(`/visit/${visit.id}/blood-pressure`)} /> : <Button title="Help the next person" onPress={toQueue} />}
          <Button title="A danger sign appeared" kind="red" onPress={() => replaceWith(`/emergency/${startEmergency(visit.id, 'dangerSign')}`)} />
        </>
      }
    >
      <Header title="Rest and repeat" back="/queue" />
      <VisitTop person={person} stage="Tests" share={0.6} />
      <View style={styles.high}>
        <View style={styles.flex}>
          <Text color={tones.red.fg}>First reading, very high</Text>
          <Text variant="number" color={tones.red.fg} style={styles.big}>{first ? `${first.systolic}/${first.diastolic}` : ''}</Text>
        </View>
        <Icon name="cuff" size={34} color={tones.red.fg} width={1.4} />
      </View>
      <View style={styles.ring}><RingTimer label="Rest again" icon="clock" endsAt={endsAt} length={lengths.rest} big doneText="Rested" /></View>
      <PlayButton ids={['restNow']} />
      <Card title={`While ${firstName(person)} rests`}>
        <Row icon="person" title="Seated and calm" />
        <Row icon="alert" title="Watch for trouble breathing or confusion" />
      </Card>
    </Screen>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  high: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: tones.red.bg, borderRadius: radius.card, paddingHorizontal: 18, paddingVertical: 14 },
  big: { fontSize: 42, lineHeight: 48, letterSpacing: -1.6 },
  ring: { flexDirection: 'row' },
});
