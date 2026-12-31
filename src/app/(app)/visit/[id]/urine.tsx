import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BigNumber, Segmented } from '../../../../components/form';
import { Scale } from '../../../../components/Scale';
import { Button, Card, Chip, Header, Note, Row, Screen } from '../../../../components/ui';
import { VisitTop } from '../../../../components/VisitTop';
import { classifyUrine, isPossibleAcr, round1, sampleFor, toMgPerMmol } from '../../../../domain/rules';
import { SCALES } from '../../../../domain/scales';
import { countdown } from '../../../../domain/time';
import type { UrineUnit } from '../../../../domain/types';
import { useNow } from '../../../../hooks/useNow';
import { replaceWith, toNextStep, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';

export default withVisit(function Urine({ visit, person }) {
  const now = useNow();
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState<UrineUnit>('mg/mmol');
  const { addUrine, restartUrine } = useApp.getState();

  const readyAt = visit.urineReadyAt ?? Infinity;
  const expiresAt = visit.urineExpiresAt ?? Infinity;
  const early = now < readyAt;
  const expired = now >= expiresAt;
  const shown = Number(value);
  const acr = toMgPerMmol(shown, unit);
  const ok = value !== '' && value !== '.' && isPossibleAcr(acr);
  const outcome = ok ? classifyUrine(acr, sampleFor(visit)) : null;

  if (expired) {
    const again = () => {
      restartUrine(visit.id);
      replaceWith(`/visit/${visit.id}/collect`);
    };
    return (
      <Screen still={2} footer={<Button title="Start a new test" icon="play" onPress={again} />}>
        <Header title="Test the urine again" back="/queue" />
        <VisitTop person={person} stage="Tests" share={0.7} />
        <Note tone="red">The test was not read in time, so its number is not valid. Throw it away and start a new test.</Note>
        <Card title="Do this now">
          <Row icon="kit" title="Open a new urine test" />
          <Row icon="cup" title={`Use the cup marked ${person.cardCode}`} />
        </Card>
      </Screen>
    );
  }

  const save = () => {
    if (!ok) return;
    addUrine(visit.id, shown, unit);
    toNextStep(visit.id);
  };
  const left = expiresAt - now;

  return (
    <Screen still={2} footer={<Button title={early ? `Ready in ${countdown(readyAt - now)}` : 'Save and continue'} disabled={!ok || early} onPress={save} />}>
      <Header title="Read the urine test" back="/queue" />
      <VisitTop person={person} stage="Tests" share={0.85} />
      <Card title="Test">
        <Row
          icon="kit" title={early ? 'Not ready yet' : 'Ready to read now'} sub="After the time ends, the test is not valid"
          right={early ? <Chip>{countdown(readyAt - now)}</Chip> : <Chip tone={left < 90_000 ? 'red' : 'amber'}>{`${countdown(left)} left`}</Chip>}
        />
        <Row icon="card" title="Cup matches the card" sub={person.cardCode} right={<Chip tone={visit.cupScannedAt ? 'green' : 'amber'}>{visit.cupScannedAt ? 'Matched' : 'Check it'}</Chip>} />
      </Card>
      <Card title="Albumin result" pad={12}>
        <View style={styles.form}>
          <BigNumber label="Number shown on the test" value={value} onChange={setValue} decimal />
          <Segmented label="Unit" options={[{ value: 'mg/mmol', label: 'mg/mmol' }, { value: 'mg/g', label: 'mg/g' }]} value={unit} onChange={setUnit} />
          <View style={styles.scale}><Scale zones={SCALES.urine} title="Meaning, in mg/mmol" value={ok ? acr : null} shown={ok ? round1(acr) : undefined} /></View>
        </View>
      </Card>
      {value !== '' && !ok ? <Note tone="red">Check this number. It is not a possible result.</Note> : null}
      {unit === 'mg/g' && ok ? <Note>{`This is ${round1(acr)} mg/mmol.`}</Note> : null}
      {outcome === 'normal' ? <Note tone="green">No action needed for urine.</Note> : null}
      {outcome === 'repeat' ? <Note tone="amber">Raised. The first raised result must be repeated on another day.</Note> : null}
      {outcome === 'clinic' ? <Note tone="red">{visit.kind === 'urineRepeat' ? 'Raised again. The clinic must confirm it.' : 'Very raised. The clinic must confirm it, without a repeat here.'}</Note> : null}
    </Screen>
  );
});

const styles = StyleSheet.create({ form: { gap: 14 }, scale: { paddingTop: 4, paddingBottom: 4, paddingHorizontal: 4 } });
