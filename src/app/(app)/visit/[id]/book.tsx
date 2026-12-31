import { useEffect, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { api, type FreePlaces } from '../../../../api';
import { Toggle } from '../../../../components/form';
import { Button, Card, Cell, Chip, Header, Note, Press, Row, Screen, Text } from '../../../../components/ui';
import { bookingDays, planResult, reminderText, type NextAction } from '../../../../domain/rules';
import { atHour, dayMonth, shortDate, weekday } from '../../../../domain/time';
import type { Barriers, BookingKind } from '../../../../domain/types';
import { replaceWith, withVisit } from '../../../../hooks/visitFlow';
import { colors, fonts, glow, gradients } from '../../../../theme';
import { useApp } from '../../../../store';

/** Early-morning urine is tested first, so it gets the first hour. */
const HOUR_FOR: Record<BookingKind, number> = { urine: 8, bp: 10, clinic: 9 };

function DayPicker({ action, value, onChange }: { action: NextAction; value: number; onChange: (day: number) => void }) {
  const [days] = useState(() => bookingDays(atHour(Date.now(), 0, HOUR_FOR[action.kind]), action.afterDays));
  const [places, setPlaces] = useState<FreePlaces[] | null>(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let on = true;
    api.freePlaces(action.kind, days).then((p) => on && setPlaces(p), () => on && setOffline(true));
    return () => {
      on = false;
    };
  }, [action.kind, days]);

  const left = (day: number) => places?.find((p) => p.day === day)?.left;
  const chosen = left(value);
  return (
    <Card
      title={`${action.title}, ${shortDate(value)}`}
      right={offline ? <Chip>Places not known</Chip> : chosen === undefined ? <ActivityIndicator color={colors.leafDark} /> : <Chip tone={chosen === 0 ? 'red' : chosen < 4 ? 'amber' : 'green'}>{chosen === 0 ? 'Full' : `${chosen} left`}</Chip>}
    >
      <Cell pad={7}><View accessibilityRole="radiogroup" style={styles.days}>
        {days.map((day) => {
          const on = day === value;
          const full = left(day) === 0;
          return (
            <Press key={day} accessibilityRole="radio" aria-checked={on} aria-disabled={full} accessibilityLabel={`${weekday(day)} ${dayMonth(day)}${full ? ', full' : ''}`} disabled={full} onPress={() => onChange(day)} shrink={0.92} style={[styles.day, on ? styles.dayOn : null, full ? styles.dayFull : null]}>
              {on ? <Animated.View entering={ZoomIn.duration(200)} pointerEvents="none" style={styles.dayFill}><LinearGradient colors={gradients.leaf} style={styles.dayFill} /></Animated.View> : null}
              <Text variant="small" color={on ? colors.onLeaf : colors.soft} style={styles.dayName}>{weekday(day).slice(0, 3)}</Text>
              <Text color={on ? colors.onLeaf : colors.ink} style={styles.dayNumber}>{new Date(day).getDate()}</Text>
            </Press>
          );
        })}
      </View></Cell>
    </Card>
  );
}

export default withVisit(function Book({ visit, person }) {
  const finishVisit = useApp((s) => s.finishVisit);
  const [actions] = useState(() => planResult(visit).actions);
  const [days, setDays] = useState(() => actions.map((a) => bookingDays(atHour(Date.now(), 0, HOUR_FOR[a.kind]), a.afterDays)[0]));
  const [barriers, setBarriers] = useState<Barriers>({ transport: false, cost: false, family: false });

  const save = () => {
    finishVisit(visit.id, actions.map((a, i) => ({ kind: a.kind, at: days[i] })), barriers);
    replaceWith(`/visit/${visit.id}/finished`);
  };
  const toggle = (key: keyof Barriers, label: string) => (
    <Toggle label={label} value={barriers[key]} on="YES" off="NO" onChange={(v) => setBarriers({ ...barriers, [key]: v })} />
  );
  const noMessage = person.phoneType === 'none' || visit.consent?.contact === false;

  return (
    <Screen footer={<Button title={actions.length > 1 ? 'Save both bookings' : 'Save the booking'} onPress={save} />}>
      <Header title={actions.length > 1 ? 'Book the visits' : 'Book the visit'} back={`/visit/${visit.id}/result`} />
      {actions.map((a, i) => <DayPicker key={a.kind} action={a} value={days[i]} onChange={(d) => setDays(days.map((x, k) => (k === i ? d : x)))} />)}
      <Card title="What could stop this person coming?">
        <Row icon="bus" title="Transport" right={toggle('transport', 'Transport')} />
        <Row icon="money" title="Cost or missed work" right={toggle('cost', 'Cost or missed work')} />
        <Row icon="family" title="Needs family permission or company" right={toggle('family', 'Needs family permission or company')} />
      </Card>
      {noMessage ? (
        <Note tone="amber">{person.phoneType === 'none' ? 'There is no phone, so no reminder can be sent. Write the dates on the card.' : 'This person did not agree to messages. Write the dates on the card.'}</Note>
      ) : (
        <Card title="Reminder message"><Row icon="message" title={reminderText(days[0], dayMonth)} sub="It never says what the visit is for" /></Card>
      )}
    </Screen>
  );
});

const styles = StyleSheet.create({
  days: { flexDirection: 'row', gap: 6 },
  day: { flex: 1, alignItems: 'center', borderRadius: 19, paddingVertical: 12, backgroundColor: colors.tile },
  dayOn: { ...glow.leaf },
  dayFill: { ...StyleSheet.absoluteFill, borderRadius: 19 },
  dayFull: { opacity: 0.4 },
  dayName: { fontSize: 13 },
  dayNumber: { fontFamily: fonts.headBold, fontSize: 21, lineHeight: 27 },
});
