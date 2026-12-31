import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BigNumber } from '../../../../components/form';
import { PlayButton } from '../../../../components/PlayButton';
import { BpScale } from '../../../../components/Scale';
import { SeatedChecks } from '../../../../components/Seated';
import { Button, Card, Chip, Header, Note, Screen } from '../../../../components/ui';
import { VisitTop } from '../../../../components/VisitTop';
import { classifyBp, isPossibleBp } from '../../../../domain/rules';
import { countdown } from '../../../../domain/time';
import { useNow } from '../../../../hooks/useNow';
import { replaceWith, toNextStep, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';

export default withVisit(function BloodPressure({ visit, person }) {
  const now = useNow();
  const [top, setTop] = useState('');
  const [low, setLow] = useState('');
  const addBp = useApp((s) => s.addBp);

  const second = visit.bp.length > 0;
  // Two very high readings are an emergency, so the words change after the first one.
  const wasVeryHigh = visit.bp.some((r) => classifyBp(r) === 'veryHigh');
  const resting = visit.restEndsAt !== undefined && now < visit.restEndsAt;
  const reading = { systolic: Number(top), diastolic: Number(low) };
  const full = top.length >= 2 && low.length >= 2;
  const possible = full && isPossibleBp(reading.systolic, reading.diastolic);
  const outcome = possible ? classifyBp(reading) : null;

  const save = () => {
    if (!possible) return;
    const result = addBp(visit.id, reading);
    if (result === 'restAndRepeat') replaceWith(`/visit/${visit.id}/high-reading`);
    else if (result === 'done') toNextStep(visit.id);
    else replaceWith(`/emergency/${result}`);
  };

  const button = outcome === 'veryHigh' ? (wasVeryHigh ? 'Save and send to hospital' : 'Save and rest again') : 'Save reading';
  return (
    <Screen still={2} footer={<Button title={resting ? `Rest first, ${countdown((visit.restEndsAt ?? now) - now)} left` : button} kind={outcome === 'veryHigh' ? 'red' : 'main'} disabled={!possible || resting} onPress={save} />}>
      <Header title={wasVeryHigh ? 'Second reading' : second ? 'Measure again' : 'Blood pressure'} back="/queue" />
      <VisitTop person={person} stage="Tests" share={0.6} sub={resting ? 'Still resting' : 'Rested for 5 minutes'} />
      <Card title="Reading" right={<Chip>mmHg</Chip>} pad={12}>
        <View style={styles.numbers}>
          <BigNumber label="Top number" value={top} onChange={setTop} />
          <BigNumber label="Bottom number" value={low} onChange={setLow} />
        </View>
        <View style={styles.scale}><BpScale reading={possible ? reading : null} /></View>
      </Card>
      {full && !possible ? <Note tone="red">Check these numbers. The top number must be higher than the bottom one, and both must be possible readings.</Note> : null}
      {outcome === 'veryHigh' ? <Note tone="red">{wasVeryHigh ? 'Still very high after the rest. This person needs the hospital now.' : 'Very high. Rest for five more minutes and measure again.'}</Note> : null}
      {outcome === 'raised' ? <Note tone="amber">Raised. Book the clinic and a recheck on another day.</Note> : null}
      {outcome === 'normal' ? <Note tone="green">No blood pressure action needed today.</Note> : null}
      <Card title="While you measure" pad={12}><SeatedChecks /></Card>
      <PlayButton ids={['stillForBp']} />
    </Screen>
  );
});

const styles = StyleSheet.create({ numbers: { flexDirection: 'row', gap: 12 }, scale: { paddingTop: 20, paddingBottom: 4, paddingHorizontal: 4 } });
