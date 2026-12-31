import { Fold } from '../../../../components/Fold';
import type { IconName, LineName } from '../../../../components/Icon';
import { firstName } from '../../../../components/person';
import { PlayButton, Talk } from '../../../../components/PlayButton';
import { Report } from '../../../../components/Report';
import { BpScale, Scale } from '../../../../components/Scale';
import { Button, Card, Chip, go, Header, Note, Panel, Row, Screen, Text } from '../../../../components/ui';
import { VisitTop } from '../../../../components/VisitTop';
import { explainResult } from '../../../../domain/explain';
import { planResult, reviewChoices, reviewReasons, round1, workerWantsClinic, type ResultLevel } from '../../../../domain/rules';
import { SCALES } from '../../../../domain/scales';
import type { BookingKind } from '../../../../domain/types';
import { replaceWith, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';
import type { Report as Tone } from '../../../../theme';

const icons: Record<BookingKind, IconName> = { urine: 'cup', bp: 'cuff', clinic: 'hospital' };
const looks: Record<ResultLevel, { text: string; sub: string; tone: Tone; mark: LineName }> = {
  normal: { text: 'No problem found today', sub: 'This does not rule out kidney disease. Check again in one year.', tone: 'green', mark: 'check' },
  repeat: { text: 'Needs another test', sub: 'Today’s result is not a diagnosis.', tone: 'amber', mark: 'sync' },
  clinic: { text: 'Needs the clinic', sub: 'The clinic must confirm this result.', tone: 'red', mark: 'mark' },
};
const askedFor = { text: 'You asked for the clinic', sub: 'The clinic checks this person because you decided it.', tone: 'amber', mark: 'user' } as const;

export default withVisit(function Result({ visit, person }) {
  const { finishVisit, undoReviews } = useApp.getState();
  const plan = planResult(visit);
  const { reasons, gaps } = explainResult(visit);
  const bp = visit.bp.at(-1);
  const none = plan.actions.length === 0;
  const mine = workerWantsClinic(visit) && plan.actions[0]?.title.includes('you asked for');
  const look = mine ? askedFor : looks[plan.level];
  const decision = visit.reviews?.filter((r) => !r.undoneAt).at(-1);

  const next = () => {
    if (!none) return go(`/visit/${visit.id}/book`);
    finishVisit(visit.id, [], { transport: false, cost: false, family: false });
    replaceWith(`/visit/${visit.id}/finished`);
  };

  return (
    <Screen still={2} footer={<Button title={none ? 'Finish the visit' : plan.actions.length === 1 ? 'Book the visit' : plan.actions.length === 2 ? 'Book both visits' : `Book ${plan.actions.length} visits`} onPress={next} />}>
      <Header title={`Next step for ${firstName(person)}`} back="/queue" />
      <VisitTop person={person} stage="Result" />
      <Report title={look.text} sub={look.sub} tone={look.tone} mark={look.mark} />
      <Panel>
        <Talk id={plan.phrase} size={21} />
        <PlayButton ids={[plan.phrase]} />
      </Panel>
      {none ? (
        <Card title="What happens next"><Row icon="calendar" title="Check again in one year" sub="Sooner if something changes" /></Card>
      ) : (
        <Card title="What is needed">
          {plan.actions.map((a, i) => (
            <Row key={a.kind} icon={icons[a.kind]} title={a.title} sub={a.detail} right={<Chip>{i + 1}</Chip>} />
          ))}
        </Card>
      )}
      <Card title="Why the app says this">
        {reasons.map((r) => (
          <Fold key={r.test} icon={r.test === 'bp' ? 'cuff' : 'cup'} title={r.title} sub={r.sub}>
            {r.test === 'bp' && bp ? <BpScale reading={bp} /> : null}
            {r.test === 'urine' && visit.urine ? <Scale zones={SCALES.urine} title="Urine albumin, mg/mmol" value={visit.urine.acr} shown={round1(visit.urine.acr)} /> : null}
          </Fold>
        ))}
        <Fold icon="help" title="What the app does not know" sub={`${gaps.length} ${gaps.length === 1 ? 'thing' : 'things'} to think about`}>
          {gaps.map((g) => <Text key={g}>{g}</Text>)}
        </Fold>
        <Row icon="rules" title="How the app decides" sub="Fixed limits, no AI" onPress={() => go('/settings/decides')} />
      </Card>
      <Card title="You have the last word">
        {decision ? <Row icon="shield" title={reviewChoices[decision.choice]} sub={reviewReasons[decision.reason]} right={<Chip label="Take back this decision" onPress={() => undoReviews(visit.id)}>Undo</Chip>} /> : null}
        <Row icon="person" title={decision ? 'Change your decision' : 'You see it another way?'} sub="Ask for more care than the app does" onPress={() => replaceWith(`/visit/${visit.id}/decide`)} />
      </Card>
      <Note>Do not say that this person has kidney disease. Only the clinic can confirm it.</Note>
    </Screen>
  );
});
