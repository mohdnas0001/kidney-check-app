import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { firstName, Who } from '../../../../components/person';
import { Seated } from '../../../../components/Seated';
import { VisitTop } from '../../../../components/VisitTop';
import { PlayButton } from '../../../../components/PlayButton';
import { RingTimer } from '../../../../components/RingTimer';
import { Scanner } from '../../../../components/Scanner';
import { Button, Card, Chip, go, Header, Note, Row, Screen } from '../../../../components/ui';
import { needsBp, needsUrine, nextStep, timerLengths } from '../../../../domain/flow';
import { useNow } from '../../../../hooks/useNow';
import { toNextStep, toQueue, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';

export default withVisit(function Collect({ visit, person }) {
  const now = useNow();
  const [scanning, setScanning] = useState(false);
  const [wrongCup, setWrongCup] = useState(false);
  const { setCup, startTimers } = useApp.getState();
  const lengths = timerLengths(useApp((s) => s.settings.demoTimers));

  const urine = needsUrine(visit) && !visit.urine;
  const rest = needsBp(visit) && visit.bp.length === 0;
  const started = (!urine || visit.urineReadyAt !== undefined) && (!rest || visit.restEndsAt !== undefined);
  const step = nextStep(visit, now);
  const name = firstName(person);

  const scanned = (code: string) => {
    if (code.trim().toUpperCase() !== person.cardCode) {
      setWrongCup(true);
      return;
    }
    setWrongCup(false);
    setScanning(false);
    setCup(visit.id, 'scanned');
  };

  if (scanning) {
    return (
      <Screen still={2} footer={<Button title="Demo: scan this cup" kind="light" onPress={() => scanned(person.cardCode)} />}>
        <Header title="Scan the cup" onBack={() => setScanning(false)} />
        <Who person={person} />
        <Scanner onCode={scanned} hint={`The cup must say ${person.cardCode}`} />
        {wrongCup ? <Note tone="red">{`This is not ${name}’s cup. Look for ${person.cardCode}.`}</Note> : null}
      </Screen>
    );
  }

  if (!started) {
    const ready = !urine || (visit.cupGivenAt !== undefined && visit.cupScannedAt !== undefined);
    return (
      <Screen still={2} footer={<Button title={urine && rest ? 'Start the test and the rest' : urine ? 'Start the urine test' : 'Start the rest'} icon="play" disabled={!ready} onPress={() => startTimers(visit.id)} />}>
        <Header title={urine ? 'Urine and rest' : 'Rest first'} back="/queue" />
        <VisitTop person={person} stage="Tests" share={0.25} />
        {urine ? (
          <>
            <Card title="Do these in order">
              <Row
                icon="cup" title={`Give ${name} the marked cup`} sub={`Label ${person.cardCode}`}
                right={visit.cupGivenAt ? <Chip tone="green">Done</Chip> : <Chip tone="main" label="The cup was given" onPress={() => setCup(visit.id, 'given')}>Given</Chip>}
              />
              <Row
                icon="card" title="Scan the returned cup" sub="So no cups are mixed up"
                right={visit.cupScannedAt ? <Chip tone="green">Done</Chip> : visit.cupGivenAt ? <Chip tone="main" label="Scan the cup" onPress={() => setScanning(true)}>Scan</Chip> : <Chip>Next</Chip>}
              />
              <Row icon="kit" title={rest ? `Start the test and seat ${name}` : 'Start the test'} sub="Both timers run together" right={<Chip>{ready ? 'Now' : 'Next'}</Chip>} />
            </Card>
            <PlayButton ids={['giveCup']} />
            <Button title="Show the label" icon="scan" kind="light" compact onPress={() => go(`/card/${person.id}`)} />
          </>
        ) : (
          <>
            <Card title="Before the rest" pad={10}><Seated sex={person.sex} /></Card>
            <PlayButton ids={['restNow']} />
          </>
        )}
      </Screen>
    );
  }

  const waiting = step.key === 'waiting';
  const both = rest && !!visit.restEndsAt && urine && !!visit.urineReadyAt;
  return (
    <Screen
      footer={
        <>
          {waiting ? null : <Button title={step.label} onPress={() => toNextStep(visit.id)} />}
          <Button title="Help the next person" kind={waiting ? 'main' : 'light'} onPress={toQueue} />
        </>
      }
    >
      <Header title={urine && rest ? 'Urine and rest' : urine ? 'Urine test' : 'Rest'} back="/queue" />
      <VisitTop person={person} stage="Tests" />
      <View style={styles.rings}>
        {rest && visit.restEndsAt ? <RingTimer label="Rest" icon="clock" big={!both} endsAt={visit.restEndsAt} length={lengths.rest} doneText="Rested" /> : null}
        {urine && visit.urineReadyAt ? <RingTimer label="Urine test" icon="kit" big={!both} endsAt={visit.urineReadyAt} length={lengths.urineTest} doneText="Ready" /> : null}
      </View>
      <Note tone={waiting ? 'grey' : 'amber'}>{waiting ? `You can help someone else. The app will call you back to ${name}.` : `${name} is ready for you.`}</Note>
      {rest ? <PlayButton ids={['restNow']} /> : null}
      {rest && waiting ? <Card title={`How ${name} should sit`} pad={10}><Seated sex={person.sex} /></Card> : null}
    </Screen>
  );
});

const styles = StyleSheet.create({ rings: { flexDirection: 'row', gap: 12 } });
