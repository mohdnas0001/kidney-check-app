import type { IconName } from '../../../components/Icon';
import { Card, Chip, Header, Note, Row, Screen } from '../../../components/ui';
import { LIMITS, RULES_VERSION } from '../../../domain/rules';

const { adultAge, bpRaised, bpVeryHigh, acrRaised, acrVeryRaised } = LIMITS;

interface Line {
  icon: IconName;
  title: string;
  sub?: string;
  right?: string;
}
const parts: { title: string; lines: Line[] }[] = [
  {
    title: 'Who it is for',
    lines: [
      { icon: 'person', title: `Adults of ${adultAge} and older`, sub: 'Not for children and not in pregnancy' },
      { icon: 'shield', title: 'Used by trained health workers', sub: 'Not for people to test themselves' },
    ],
  },
  {
    title: 'Its limits',
    lines: [
      { icon: 'cuff', title: 'Raised blood pressure', sub: 'Measured again on another day', right: `${bpRaised.systolic}/${bpRaised.diastolic}` },
      { icon: 'cuff', title: 'Very high blood pressure', sub: 'Twice in one visit means hospital now', right: `${bpVeryHigh.systolic}/${bpVeryHigh.diastolic}` },
      { icon: 'cup', title: 'Raised urine albumin', sub: 'Repeated in the early morning, then the clinic', right: `${acrRaised} mg/mmol` },
      { icon: 'cup', title: 'Very raised urine albumin', sub: 'Straight to the clinic', right: `${acrVeryRaised} mg/mmol` },
      { icon: 'alert', title: 'A danger sign', sub: 'Yes or not sure means hospital now' },
    ],
  },
  {
    title: 'What it cannot do',
    lines: [
      { icon: 'kidney', title: 'It cannot say who has kidney disease', sub: 'Only the clinic can, with laboratory tests' },
      { icon: 'drop', title: 'It does not test blood', sub: 'A normal result can still miss a problem' },
      { icon: 'help', title: 'It does not use the five health answers', sub: 'They are saved for the clinic. You weigh them yourself' },
      { icon: 'kit', title: 'It cannot see a badly done test', sub: 'Talking, a wrong cuff or a fever can change a number' },
    ],
  },
  {
    title: 'Where AI is allowed',
    lines: [
      { icon: 'mic', title: 'Only for the Hausa voice', sub: 'A computer voice is always marked, and a Hausa speaker must check it' },
      { icon: 'rules', title: 'Never for a result', sub: 'The same numbers always give the same answer' },
    ],
  },
];

/** What a health worker must know to judge a result for themselves. */
export default function HowTheAppDecides() {
  return (
    <Screen>
      <Header title="How the app decides" back="/settings" />
      <Note tone="green">No AI decides anything here. The app compares each number with a fixed limit, and the health worker has the last word.</Note>
      {parts.map((p) => (
        <Card key={p.title} title={p.title}>
          {p.lines.map((l) => <Row key={l.title} icon={l.icon} title={l.title} sub={l.sub} right={l.right} />)}
        </Card>
      ))}
      <Card title="Where the limits come from">
        <Row icon="cup" title="Urine: NICE guideline NG203" sub="Chronic kidney disease, United Kingdom, 2021" />
        <Row icon="heart" title="Blood pressure: ISH 2020" sub="International Society of Hypertension" />
        <Row icon="rules" title={`Rules version ${RULES_VERSION}`} sub="No clinical lead has approved them yet" right={<Chip tone="amber">Not approved</Chip>} />
      </Card>
      <Note tone="amber">Do not use this version with real patients. A clinical lead must approve every limit first.</Note>
    </Screen>
  );
}
