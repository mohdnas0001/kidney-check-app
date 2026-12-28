import { Icon } from '../../../../components/Icon';
import { Who } from '../../../../components/person';
import { PlayButton, Talk } from '../../../../components/PlayButton';
import { Button, Header, Note, Panel, Screen } from '../../../../components/ui';
import type { Answer } from '../../../../domain/types';
import { answerWords } from '../../../../i18n/phrases';
import { replaceWith, toNextStep, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';

export default withVisit(function Danger({ visit, person }) {
  const setDanger = useApp((s) => s.setDanger);
  const lang = useApp((s) => s.settings.patientLanguage);

  const answer = (value: Answer) => {
    const emergencyId = setDanger(visit.id, value);
    if (emergencyId) replaceWith(`/emergency/${emergencyId}`);
    else toNextStep(visit.id);
  };
  const button = (value: Answer, kind: 'light' | 'red') => (
    <Button title={answerWords[value][lang]} sub={lang === 'ha' ? answerWords[value].en : undefined} kind={kind} onPress={() => answer(value)} />
  );

  return (
    <Screen footer={<>{button('no', 'light')}{button('yes', 'red')}{button('unsure', 'red')}</>}>
      <Header title="Danger check" back="/queue" />
      <Who person={person} />
      <Panel>
        <Icon name="alert" size={56} />
        <Talk id="danger" />
        <PlayButton ids={['danger']} />
      </Panel>
      <Note>“Does not know” is treated as danger.</Note>
    </Screen>
  );
});
