import { useState } from 'react';
import { Toggle } from '../../../../components/form';
import { Button, Card, Header, Hint, Note, Row, Screen } from '../../../../components/ui';
import { VisitTop } from '../../../../components/VisitTop';
import { toNextStep, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';

export default withVisit(function Delay({ visit, person }) {
  const [reasons, setReasons] = useState({ fever: false, infection: false, period: false });
  const { setDelay, startTimers } = useApp.getState();
  const wait = Object.values(reasons).some(Boolean);
  const woman = person.sex === 'female';
  const onlyUrine = visit.kind === 'urineRepeat';

  const next = () => {
    setDelay(visit.id, reasons);
    // Without a urine test only the rest timer is needed.
    if (wait && !onlyUrine) startTimers(visit.id);
    toNextStep(visit.id);
  };
  const toggle = (key: keyof typeof reasons, label: string) => (
    <Toggle label={label} value={reasons[key]} on="YES" off="NO" onChange={(v) => setReasons({ ...reasons, [key]: v })} />
  );

  return (
    <Screen footer={<Button title={!wait ? 'Collect urine' : onlyUrine ? 'Book another day' : 'Rest, then blood pressure'} onPress={next} />}>
      <Header title="Can we test urine today?" back="/queue" />
      <VisitTop person={person} stage="Tests" share={0.1} />
      <Hint>These can change the result for a short time. Switch on any that is true today.</Hint>
      <Card title="Today">
        <Row icon="fever" title="Fever" right={toggle('fever', 'Fever')} />
        <Row icon="cup" title="Burning or infection when passing urine" right={toggle('infection', 'Burning or infection when passing urine')} last={!woman} />
        {woman ? <Row icon="calendar" title="Period" right={toggle('period', 'Period')} last /> : null}
      </Card>
      {wait ? (
        <Note tone="amber">{onlyUrine ? 'Do the urine test on another day.' : 'Do the urine test on another day. Blood pressure can still be checked now.'}</Note>
      ) : (
        <Note tone="green">Nothing to delay. Collect the urine now.</Note>
      )}
    </Screen>
  );
});
