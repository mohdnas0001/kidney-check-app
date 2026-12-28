import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import type { IconName } from '../../../../components/Icon';
import { Who } from '../../../../components/person';
import { PlayButton, Talk } from '../../../../components/PlayButton';
import { Button, goBack, Header, Panel, Screen, Tile } from '../../../../components/ui';
import { RISK_QUESTIONS, type Answer, type RiskQuestion } from '../../../../domain/types';
import { answerWords } from '../../../../i18n/phrases';
import { toNextStep, withVisit } from '../../../../hooks/visitFlow';
import { colors } from '../../../../theme';
import { useApp } from '../../../../store';

const icons: Record<RiskQuestion, IconName> = {
  highBloodPressure: 'cuff', diabetes: 'drop', familyKidneyDisease: 'family', ownKidneyProblem: 'kidney', heartDiseaseOrStroke: 'heart',
};
const last = RISK_QUESTIONS.length - 1;

export default withVisit(function Questions({ visit, person }) {
  const setAnswer = useApp((s) => s.setAnswer);
  const lang = useApp((s) => s.settings.patientLanguage);
  // Opens at the first question without an answer.
  const [i, setI] = useState(() => Math.max(0, RISK_QUESTIONS.findIndex((q) => visit.answers[q] === undefined)));
  const q = RISK_QUESTIONS[i];

  const answer = (value: Answer) => {
    setAnswer(visit.id, { [q]: value });
    if (i < last) setI(i + 1);
    else toNextStep(visit.id);
  };
  const button = (value: Answer) => (
    <Button
      title={answerWords[value][lang]} sub={lang === 'ha' ? answerWords[value].en : undefined}
      kind={visit.answers[q] === value ? 'sage' : 'light'} onPress={() => answer(value)}
    />
  );

  return (
    <Screen footer={<>{button('yes')}{button('no')}{button('unsure')}</>}>
      <Header title={`Question ${i + 1} of ${RISK_QUESTIONS.length}`} onBack={() => (i > 0 ? setI(i - 1) : goBack('/queue'))} />
      <View accessibilityRole="progressbar" aria-valuemin={1} aria-valuemax={RISK_QUESTIONS.length} aria-valuenow={i + 1} style={styles.bars}>
        {RISK_QUESTIONS.map((k, n) => <View key={k} style={[styles.bar, n <= i ? styles.barOn : null]} />)}
      </View>
      <Who person={person} />
      <Animated.View key={q} entering={FadeInRight.duration(220)}>
        <Panel>
          <Tile icon={icons[q]} size={78} />
          <Talk id={q} />
          <PlayButton ids={[q]} />
        </Panel>
      </Animated.View>
    </Screen>
  );
});

const styles = StyleSheet.create({
  bars: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#C6CFCB' },
  barOn: { backgroundColor: colors.sageDark },
});
