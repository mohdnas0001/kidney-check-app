import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { HeaderActions } from '../../../components/HeaderActions';
import { Avatar, Card, Chip, Empty, go, Header, Row, Screen } from '../../../components/ui';
import { followUpList, type FollowUp, type FollowUpGroup } from '../../../domain/followUp';
import { bookingLabel } from '../../../domain/rules';
import { clock, shortDate, startOfDay } from '../../../domain/time';
import { useNow } from '../../../hooks/useNow';
import { useApp } from '../../../store';

type Filter = 'all' | FollowUpGroup;
const titles: Record<FollowUpGroup, string> = { missed: 'Missed', today: 'Today', upcoming: 'Coming up' };
const groups: FollowUpGroup[] = ['missed', 'today', 'upcoming'];

export default function FollowUpScreen() {
  const today = startOfDay(useNow());
  const { appointments, people, contacts } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  // The list only changes with the day, so the clock does not redraw it.
  const list = followUpList(appointments, people, contacts, today);
  const count = (g: FollowUpGroup) => list.filter((f) => f.group === g).length;

  const row = (f: FollowUp, last: boolean) => {
    const p = people.find((x) => x.id === f.appointment.personId);
    if (!p) return null;
    const sub = f.group === 'missed' ? f.detail : f.group === 'today' ? `${clock(f.appointment.at)}, ${bookingLabel[f.appointment.kind].toLowerCase()}` : bookingLabel[f.appointment.kind];
    return (
      <Row
        key={f.appointment.id} left={<Avatar name={p.name} />} title={p.name} sub={sub} last={last}
        right={<Chip tone={f.tone}>{f.group === 'upcoming' ? shortDate(f.appointment.at) : f.label}</Chip>}
        onPress={() => go(f.group === 'today' ? `/person/${p.id}` : `/follow-up/${f.appointment.id}`)}
      />
    );
  };

  const shown = groups.filter((g) => (filter === 'all' || filter === g) && count(g) > 0);
  return (
    <Screen tabs>
      <Header title="Follow-up" right={<HeaderActions />} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters} style={styles.strip}>
        <Chip tone={filter === 'all' ? 'dark' : 'grey'} label="Show all" onPress={() => setFilter('all')}>{`All ${list.length}`}</Chip>
        {groups.map((g) => <Chip key={g} tone={filter === g ? 'dark' : 'grey'} label={`Show ${titles[g]}`} onPress={() => setFilter(g)}>{`${titles[g]} ${count(g)}`}</Chip>)}
      </ScrollView>
      {shown.length === 0 ? <Card><Empty icon="calendar" title="Nobody here" body="People appear here when a visit is booked or missed." /></Card> : null}
      {shown.map((g) => {
        const items = list.filter((f) => f.group === g);
        return <Card key={g} title={titles[g]}>{items.map((f, i) => row(f, i === items.length - 1))}</Card>;
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({ strip: { flexGrow: 0, marginHorizontal: -16 }, filters: { gap: 8, paddingHorizontal: 16 } });
