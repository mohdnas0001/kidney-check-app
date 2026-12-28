import { StyleSheet, View } from 'react-native';
import type { IconName } from '../../../../components/Icon';
import { firstName } from '../../../../components/person';
import { PlayButton, Talk } from '../../../../components/PlayButton';
import { Button, Card, Chip, go, Header, Note, Panel, Row, Screen } from '../../../../components/ui';
import { planResult, round1, type ResultLevel } from '../../../../domain/rules';
import type { BookingKind } from '../../../../domain/types';
import { replaceWith, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';

const icons: Record<BookingKind, IconName> = { urine: 'cup', bp: 'cuff', clinic: 'hospital' };
const badge: Record<ResultLevel, { text: string; tone: 'green' | 'amber' | 'red' }> = {
  normal: { text: 'No problem found', tone: 'green' },
  repeat: { text: 'Needs another test', tone: 'amber' },
  clinic: { text: 'Needs the clinic', tone: 'red' },
};

export default withVisit(function Result({ visit, person }) {
  const finishVisit = useApp((s) => s.finishVisit);
  const plan = planResult(visit);
  const bp = visit.bp.at(-1);
  const none = plan.actions.length === 0;

  const next = () => {
    if (!none) return go(`/visit/${visit.id}/book`);
    finishVisit(visit.id, [], { transport: false, cost: false, family: false });
    replaceWith(`/visit/${visit.id}/finished`);
  };

  return (
    <Screen footer={<Button title={none ? 'Finish the visit' : plan.actions.length === 1 ? 'Book the visit' : 'Book both visits'} onPress={next} />}>
      <Header title={`Next step for ${firstName(person)}`} back="/queue" />
      <Panel>
        <View style={styles.top}><Chip tone={badge[plan.level].tone}>{badge[plan.level].text}</Chip></View>
        <Talk id={plan.phrase} size={21} />
        <PlayButton ids={[plan.phrase]} />
      </Panel>
      {none ? (
        <Card title="What happens next"><Row icon="calendar" title="Check again in one year" sub="Sooner if something changes" last /></Card>
      ) : (
        <Card title="What is needed">
          {plan.actions.map((a, i) => (
            <Row key={a.kind} icon={icons[a.kind]} title={a.title} sub={a.detail} last={i === plan.actions.length - 1} right={<Chip tone="dark">{i + 1}</Chip>} />
          ))}
        </Card>
      )}
      <Card title="Today’s results">
        {bp ? <Row icon="cuff" title="Blood pressure" right={`${bp.systolic}/${bp.diastolic}`} last={!visit.urine && !visit.delay} /> : null}
        {visit.urine ? <Row icon="kit" title="Urine albumin" right={`${round1(visit.urine.acr)} mg/mmol`} last /> : visit.delay ? <Row icon="kit" title="Urine albumin" right="Another day" last /> : null}
      </Card>
      <Note>Do not say that this person has kidney disease. Only the clinic can confirm it.</Note>
    </Screen>
  );
});

const styles = StyleSheet.create({ top: { flexDirection: 'row' } });
