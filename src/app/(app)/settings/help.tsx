import type { IconName } from '../../../components/Icon';
import { Card, Header, Note, Row, Screen } from '../../../components/ui';

interface Step {
  icon: IconName;
  title: string;
  sub: string;
}
const parts: { title: string; steps: Step[] }[] = [
  {
    title: 'One visit',
    steps: [
      { icon: 'card', title: '1. Scan or search', sub: 'One person has one record' },
      { icon: 'shield', title: '2. Ask for agreement', sub: 'No agreement, no test' },
      { icon: 'alert', title: '3. Danger check', sub: 'Yes or not sure means hospital now' },
      { icon: 'help', title: '4. Five health questions', sub: 'Play them in Hausa' },
      { icon: 'cup', title: '5. Urine and rest together', sub: 'Help the next person while the timers run' },
      { icon: 'cuff', title: '6. Blood pressure, then read the urine', sub: 'The app calls you back in time' },
      { icon: 'calendar', title: '7. Give the next step and book it', sub: 'Write the dates on the card' },
    ],
  },
  {
    title: 'Reading the queue',
    steps: [
      { icon: 'person', title: 'Big card at the top', sub: 'The next person who needs you' },
      { icon: 'hospital', title: 'Red', sub: 'Do this first' },
      { icon: 'clock', title: 'Amber', sub: 'Ready for you now' },
      { icon: 'phone', title: 'Grey with a time', sub: 'A timer is running, help someone else' },
    ],
  },
  {
    title: 'When someone does not come',
    steps: [
      { icon: 'phone', title: 'Days 1 to 7', sub: 'Call, up to three times' },
      { icon: 'home', title: 'From day 8', sub: 'Visit at home' },
      { icon: 'person', title: 'From day 14', sub: 'Hand over to your supervisor' },
    ],
  },
];

export default function Help() {
  return (
    <Screen>
      <Header title="How to use the app" back="/settings" />
      {parts.map((p) => (
        <Card key={p.title} title={p.title}>
          {p.steps.map((s, i) => <Row key={s.title} icon={s.icon} title={s.title} sub={s.sub} last={i === p.steps.length - 1} />)}
        </Card>
      ))}
      <Note>This app does not say who has kidney disease. It finds people who need another test or the clinic.</Note>
    </Screen>
  );
}
