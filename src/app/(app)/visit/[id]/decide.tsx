import { useState } from 'react';
import { PickList } from '../../../../components/form';
import { firstName } from '../../../../components/person';
import { Button, Card, Header, Hint, Screen } from '../../../../components/ui';
import { VisitTop } from '../../../../components/VisitTop';
import { reviewChoices, reviewReasons } from '../../../../domain/rules';
import type { ReviewChoice, ReviewReason } from '../../../../domain/types';
import { replaceWith, withVisit } from '../../../../hooks/visitFlow';
import { callNumber } from '../../../../services/phone';
import { useApp } from '../../../../store';
import { colors } from '../../../../theme';

const options = <T extends string>(words: Record<T, string>) => (Object.keys(words) as T[]).map((value) => ({ value, label: words[value] }));

/** The health worker can ask for more care than the limits do. The reason is kept with the visit. */
export default withVisit(function Decide({ visit, person }) {
  const [choice, setChoice] = useState<ReviewChoice | null>(null);
  const [reason, setReason] = useState<ReviewReason | null>(null);
  const supervisor = useApp((s) => s.info?.supervisor);
  const { addReview, startEmergency } = useApp.getState();
  const back = `/visit/${visit.id}/result`;

  const save = () => {
    if (!choice || !reason) return;
    addReview(visit.id, { choice, reason });
    if (choice === 'measure') return replaceWith(`/visit/${visit.id}/blood-pressure`);
    if (choice === 'supervisor' && supervisor) void callNumber(supervisor.phone);
    replaceWith(back);
  };

  const title = choice === 'measure' ? 'Save and measure again' : choice === 'supervisor' ? `Save and call ${supervisor?.name.split(' ')[0] ?? 'my supervisor'}` : 'Save my decision';
  // A repeat urine visit has no blood pressure to measure again.
  const choices = options(reviewChoices).filter((o) => o.value !== 'measure' || visit.bp.length > 0);
  return (
    <Screen still={2} footer={<Button title={title} disabled={!choice || !reason} onPress={save} />}>
      <Header title="Your decision" onBack={() => replaceWith(back)} />
      <VisitTop person={person} stage="Result" />
      <Hint>{`The app compares numbers with limits. You can see ${firstName(person)}, so you decide.`}</Hint>
      <Card title="What do you want to do?"><PickList options={choices} value={choice} onChange={setChoice} /></Card>
      <Card title="Why?"><PickList options={options(reviewReasons)} value={reason} onChange={setReason} /></Card>
      <Button title="Danger now, send to hospital" icon="alert" kind="light" color={colors.redDeep} compact onPress={() => replaceWith(`/emergency/${startEmergency(visit.id, 'dangerSign')}`)} />
    </Screen>
  );
});
