import { StyleSheet, View } from 'react-native';
import { AnswerButton, Answers } from '../../../../components/form';
import { Icon, type IconName } from '../../../../components/Icon';
import { PlayButton, Talk } from '../../../../components/PlayButton';
import { Header, Note, Panel, Screen, Text } from '../../../../components/ui';
import { VisitTop } from '../../../../components/VisitTop';
import type { Answer } from '../../../../domain/types';
import { answerWords } from '../../../../i18n/phrases';
import { useShort } from '../../../../hooks/useShort';
import { replaceWith, toNextStep, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';
import { radius, tones } from '../../../../theme';

/** The three signs in the spoken question, as pictures. */
const signs: { icon: IconName; label: string }[] = [
  { icon: 'cup', label: 'Almost no urine' },
  { icon: 'lungs', label: 'Struggling to breathe' },
  { icon: 'dizzy', label: 'Confused' },
];
const marks: Record<Answer, IconName> = { yes: 'check', no: 'close', unsure: 'help' };

export default withVisit(function Danger({ visit, person }) {
  const setDanger = useApp((s) => s.setDanger);
  const lang = useApp((s) => s.settings.patientLanguage);
  const short = useShort();

  const answer = (value: Answer) => {
    const emergencyId = setDanger(visit.id, value);
    if (emergencyId) replaceWith(`/emergency/${emergencyId}`);
    else toNextStep(visit.id);
  };
  const button = (value: Answer, danger = false) => (
    <AnswerButton title={answerWords[value][lang]} sub={lang === 'ha' ? answerWords[value].en : undefined} icon={marks[value]} danger={danger} onPress={() => answer(value)} />
  );

  const pictures = (
    <View style={styles.signs}>
      {signs.map((s) => (
        <View key={s.label} style={styles.sign}>
          <Icon name={s.icon} size={32} color={tones.red.fg} />
          <Text variant="tiny" weight="semi" maxFontSizeMultiplier={1.2} color={tones.red.fg} center>{s.label}</Text>
        </View>
      ))}
    </View>
  );

  // On a small phone the question comes first, so it is never hidden behind the answers.
  return (
    <Screen still={2} footer={<Answers>{button('no')}{button('yes', true)}{button('unsure', true)}</Answers>}>
      <Header title="Danger check" back="/queue" />
      <VisitTop person={person} stage="Safety" />
      <Panel>
        {short ? null : pictures}
        <Talk id="danger" size={short ? 'talk' : 'title'} />
        <PlayButton ids={['danger']} />
        {short ? pictures : null}
      </Panel>
      <Note>“Does not know” is treated as danger.</Note>
    </Screen>
  );
});

const styles = StyleSheet.create({
  signs: { flexDirection: 'row', gap: 8 },
  sign: { flex: 1, minWidth: 0, alignItems: 'center', gap: 8, borderRadius: radius.tile, paddingHorizontal: 6, paddingVertical: 12, backgroundColor: tones.red.bg },
});
