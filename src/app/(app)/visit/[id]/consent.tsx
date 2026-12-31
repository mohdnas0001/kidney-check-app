import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Segmented } from '../../../../components/form';
import type { IconName } from '../../../../components/Icon';
import { PlayButton } from '../../../../components/PlayButton';
import { VisitTop } from '../../../../components/VisitTop';
import { Button, Card, Cell, Header, Note, Screen, Text, Tile } from '../../../../components/ui';
import { phrases, type PhraseId } from '../../../../i18n/phrases';
import { toNextStep, toQueue, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';

type Ask = 'test' | 'contact' | 'share';
const asks: { key: Ask; icon: IconName; phrase: PhraseId }[] = [
  { key: 'test', icon: 'kit', phrase: 'consentTest' },
  { key: 'contact', icon: 'phone', phrase: 'consentContact' },
  { key: 'share', icon: 'hospital', phrase: 'consentShare' },
];
const options = [{ value: true, label: 'Yes, agrees' }, { value: false, label: 'No' }];

export default withVisit(function Consent({ visit, person }) {
  const [answers, setAnswers] = useState<Record<Ask, boolean | null>>({ test: null, contact: null, share: null });
  const showEnglish = useApp((s) => s.settings.showEnglish);
  const lang = useApp((s) => s.settings.patientLanguage);
  const { setConsent, stopVisit } = useApp.getState();
  const { test, contact, share } = answers;
  const refused = test === false;

  const next = () => {
    if (test !== true || contact === null || share === null) return;
    setConsent(visit.id, { test, contact, share });
    toNextStep(visit.id);
  };
  const stop = () => {
    toQueue();
    stopVisit(visit.id);
  };

  return (
    <Screen
      still={2}
      footer={
        refused ? <Button title="Stop here, save nothing" kind="red" onPress={stop} />
        : <Button title={test === null || contact === null || share === null ? 'Answer all three to continue' : 'Continue'} disabled={test === null || contact === null || share === null} onPress={next} />
      }
    >
      <Header title="Ask for agreement" back="/queue" />
      <VisitTop person={person} stage="Agree" share={Math.max(0.12, Object.values(answers).filter((a) => a !== null).length / 3)} />
      <PlayButton ids={['consentIntro', 'consentTest', 'consentContact', 'consentShare']} title={lang === 'ha' ? 'Play all in Hausa' : 'Play all in English'} />
      <Card title="Three separate answers">
        {asks.map(({ key, icon, phrase }) => (
          <Cell key={key} pad={10} style={styles.ask}>
            <View style={styles.head}>
              <Tile icon={icon} />
              <View style={styles.words}>
                <Text accessibilityLanguage={lang} variant="strong">{phrases[phrase][lang]}</Text>
                {lang === 'ha' && showEnglish ? <Text variant="small">{phrases[phrase].en}</Text> : null}
              </View>
            </View>
            <Segmented label={phrases[phrase].en} options={options} value={answers[key]} onChange={(v) => setAnswers({ ...answers, [key]: v })} />
          </Cell>
        ))}
      </Card>
      {refused || contact === false ? null : <Note>They can say no, or change an answer later on their person page. It never changes their care.</Note>}
      {refused ? <Note tone="red">Without the first agreement nothing is tested and nothing is kept.</Note> : null}
      {contact === false && !refused ? <Note tone="amber">We will not call or send messages. Write the dates on the card.</Note> : null}
    </Screen>
  );
});

const styles = StyleSheet.create({
  ask: { gap: 11 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  words: { flex: 1, minWidth: 0, gap: 2 },
});
