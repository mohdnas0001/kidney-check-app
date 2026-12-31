import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { AnswerButton } from '../../../../components/form';
import type { IconName, LineName } from '../../../../components/Icon';
import { PlayButton, Talk } from '../../../../components/PlayButton';
import { goBack, Header, Panel, Screen, Tile } from '../../../../components/ui';
import { VisitTop } from '../../../../components/VisitTop';
import { RISK_QUESTIONS, type Answer, type RiskQuestion } from '../../../../domain/types';
import { answerWords } from '../../../../i18n/phrases';
import { useShort } from '../../../../hooks/useShort';
import { toNextStep, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';

const icons: Record<RiskQuestion, IconName> = {
  highBloodPressure: 'cuff', diabetes: 'drop', familyKidneyDisease: 'family', ownKidneyProblem: 'kidney', heartDiseaseOrStroke: 'heart',
};
const marks: Record<Answer, LineName> = { yes: 'check', no: 'close', unsure: 'ask' };
const last = RISK_QUESTIONS.length - 1;

export default withVisit(function Questions({ visit, person }) {
  const setAnswer = useApp((s) => s.setAnswer);
  const lang = useApp((s) => s.settings.patientLanguage);
  const short = useShort();
  // Opens at the first question without an answer.
  const [i, setI] = useState(() => Math.max(0, RISK_QUESTIONS.findIndex((q) => visit.answers[q] === undefined)));
  const q = RISK_QUESTIONS[i];

  const answer = (value: Answer) => {
    setAnswer(visit.id, { [q]: value });
    if (i < last) setI(i + 1);
    else toNextStep(visit.id);
  };
  const button = (value: Answer) => (
    <AnswerButton
      title={answerWords[value][lang]} sub={lang === 'ha' ? answerWords[value].en : undefined} icon={marks[value]}
      selected={visit.answers[q] === value} onPress={() => answer(value)}
    />
  );

  return (
    <Screen footer={<>{button('yes')}{button('no')}{button('unsure')}</>}>
      <Header title={`Question ${i + 1} of ${RISK_QUESTIONS.length}`} onBack={() => (i > 0 ? setI(i - 1) : goBack('/queue'))} />
      <VisitTop person={person} stage="Questions" share={(i + 1) / RISK_QUESTIONS.length} />
      <Animated.View key={q} entering={FadeInRight.duration(220)}>
        <Panel>
          <View style={{ flexDirection: 'row' }}><Tile icon={icons[q]} size={short ? 54 : 84} /></View>
          <Talk id={q} />
          <PlayButton ids={[q]} />
        </Panel>
      </Animated.View>
    </Screen>
  );
});
