import type { IconName, LineName } from '../../../../components/Icon';
import { Fold } from '../../../../components/Fold';
import { firstName } from '../../../../components/person';
import { PlayButton, Talk } from '../../../../components/PlayButton';
import { Report } from '../../../../components/Report';
import { BpScale, Scale } from '../../../../components/Scale';
import { Button, Card, Chip, go, Header, Note, Panel, Row, Screen } from '../../../../components/ui';
import { VisitTop } from '../../../../components/VisitTop';
import { planResult, round1, type ResultLevel } from '../../../../domain/rules';
import { SCALES } from '../../../../domain/scales';
import type { BookingKind } from '../../../../domain/types';
import { replaceWith, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';
import type { Report as Tone } from '../../../../theme';

const icons: Record<BookingKind, IconName> = { urine: 'cup', bp: 'cuff', clinic: 'hospital' };
const looks: Record<ResultLevel, { text: string; sub: string; tone: Tone; mark: LineName }> = {
  normal: { text: 'No problem found', sub: 'Nothing to book. Check again in one year.', tone: 'green', mark: 'check' },
  repeat: { text: 'Needs another test', sub: 'Today’s result is not a diagnosis.', tone: 'amber', mark: 'sync' },
  clinic: { text: 'Needs the clinic', sub: 'The clinic must confirm this result.', tone: 'red', mark: 'mark' },
};

export default withVisit(function Result({ visit, person }) {
  const finishVisit = useApp((s) => s.finishVisit);
  const plan = planResult(visit);
  const bp = visit.bp.at(-1);
  const none = plan.actions.length === 0;
  const look = looks[plan.level];

  const next = () => {
    if (!none) return go(`/visit/${visit.id}/book`);
    finishVisit(visit.id, [], { transport: false, cost: false, family: false });
    replaceWith(`/visit/${visit.id}/finished`);
  };

  return (
    <Screen still={2} footer={<Button title={none ? 'Finish the visit' : plan.actions.length === 1 ? 'Book the visit' : 'Book both visits'} onPress={next} />}>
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
            <Row key={a.kind} icon={icons[a.kind]} title={a.title} sub={a.detail} right={<Chip tone="main">{i + 1}</Chip>} />
          ))}
        </Card>
      )}
      <Card>
        <Fold icon="chart" title="Today’s results" sub={[bp ? `${bp.systolic}/${bp.diastolic} mmHg` : null, visit.urine ? `${round1(visit.urine.acr)} mg/mmol` : visit.delay ? 'urine another day' : null].filter(Boolean).join(', ')}>
          {bp ? <BpScale reading={bp} /> : null}
          {visit.urine ? <Scale zones={SCALES.urine} title="Urine albumin, mg/mmol" value={visit.urine.acr} shown={round1(visit.urine.acr)} /> : null}
        </Fold>
      </Card>
      <Note>Do not say that this person has kidney disease. Only the clinic can confirm it.</Note>
    </Screen>
  );
});
