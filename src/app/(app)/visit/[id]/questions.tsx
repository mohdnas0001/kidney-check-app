import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Bubble } from '../../../../components/Bubble';
import { AnswerButton, Answers } from '../../../../components/form';
import type { IconName, LineName } from '../../../../components/Icon';
import { Rise } from '../../../../components/Motion';
import { PlayButton, Talk } from '../../../../components/PlayButton';
import { goBack, Header, Screen } from '../../../../components/ui';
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
    <Screen still={2} footer={<Answers key={q}>{button('yes')}{button('no')}{button('unsure')}</Answers>}>
      <Header title={`Question ${i + 1} of ${RISK_QUESTIONS.length}`} onBack={() => (i > 0 ? setI(i - 1) : goBack('/queue'))} />
      <VisitTop person={person} stage="Questions" share={(i + 1) / RISK_QUESTIONS.length} />
      <Rise key={q} from="right" style={styles.question}>
        {/* On a small phone the ball makes room, so the Hausa voice can be reached without scrolling. */}
        {short ? null : <View style={styles.ball}><Bubble size={86} halo={1.6} icon={icons[q]} /></View>}
        <Talk id={q} size={short ? 21 : 24} center />
        <PlayButton ids={[q]} />
      </Rise>
    </Screen>
  );
});

const styles = StyleSheet.create({ question: { gap: 14 }, ball: { alignItems: 'center' } });
