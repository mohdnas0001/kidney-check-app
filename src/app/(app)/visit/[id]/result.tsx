import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { IconName, LineName } from '../../../../components/Icon';
import { Line } from '../../../../components/Icon';
import { Hero } from '../../../../components/Hero';
import { firstName } from '../../../../components/person';
import { PlayButton, Talk } from '../../../../components/PlayButton';
import { BpScale, Scale } from '../../../../components/Scale';
import { Button, Card, Chip, Divider, go, Header, Note, Panel, Row, Screen, Text } from '../../../../components/ui';
import { VisitTop } from '../../../../components/VisitTop';
import { planResult, round1, type ResultLevel } from '../../../../domain/rules';
import { SCALES } from '../../../../domain/scales';
import type { BookingKind } from '../../../../domain/types';
import { replaceWith, withVisit } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';
import { colors, type Deep } from '../../../../theme';

const icons: Record<BookingKind, IconName> = { urine: 'cup', bp: 'cuff', clinic: 'hospital' };
const looks: Record<ResultLevel, { text: string; sub: string; tone: Deep; icon: LineName }> = {
  normal: { text: 'No problem found', sub: 'Nothing to book. Check again in one year.', tone: 'sage', icon: 'check' },
  repeat: { text: 'Needs another test', sub: 'Today’s result is not a diagnosis.', tone: 'amber', icon: 'sync' },
  clinic: { text: 'Needs the clinic', sub: 'The clinic must confirm this result.', tone: 'red', icon: 'arrow' },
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
    <Screen footer={<Button title={none ? 'Finish the visit' : plan.actions.length === 1 ? 'Book the visit' : 'Book both visits'} onPress={next} />}>
      <Header title={`Next step for ${firstName(person)}`} back="/queue" />
      <VisitTop person={person} stage="Result" />
      <Animated.View entering={FadeInDown.duration(260)}>
        <Hero tone={look.tone} style={styles.hero}>
          <View style={styles.mark}><Line name={look.icon} size={26} color={colors.ink} width={2.6} /></View>
          <View style={styles.flex}>
            <Text variant="screen" color="#FFFFFF">{look.text}</Text>
            <Text variant="small" color="#FFFFFF">{look.sub}</Text>
          </View>
        </Hero>
      </Animated.View>
      <Panel>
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
        {bp ? (
          <>
            <Row icon="cuff" title="Blood pressure" right={`${bp.systolic}/${bp.diastolic}`} last />
            <View style={styles.scale}><BpScale reading={bp} /></View>
            {visit.urine || visit.delay ? <Divider /> : null}
          </>
        ) : null}
        {visit.urine ? (
          <>
            <Row icon="kit" title="Urine albumin" right={`${round1(visit.urine.acr)} mg/mmol`} last />
            <View style={styles.scale}><Scale zones={SCALES.urine} title="Meaning, in mg/mmol" value={visit.urine.acr} shown={round1(visit.urine.acr)} /></View>
          </>
        ) : visit.delay ? <Row icon="kit" title="Urine albumin" right="Another day" last /> : null}
      </Card>
      <Note>Do not say that this person has kidney disease. Only the clinic can confirm it.</Note>
    </Screen>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0, gap: 2 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  mark: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  scale: { paddingHorizontal: 12, paddingTop: 6, paddingBottom: 14 },
});
