import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FollowTrack } from '../../../components/FollowTrack';
import { MainBar } from '../../../components/HeaderActions';
import { Avatar, Card, Chip, Empty, go, Header, Row, Screen, Stat } from '../../../components/ui';
import { followUpList, type FollowUp, type FollowUpGroup } from '../../../domain/followUp';
import { bookingLabel } from '../../../domain/rules';
import { clock, plural, shortDate, startOfDay } from '../../../domain/time';
import { useNow } from '../../../hooks/useNow';
import { useApp } from '../../../store';
import type { Tone } from '../../../theme';

type Filter = 'all' | FollowUpGroup;
const titles: Record<FollowUpGroup, string> = { missed: 'Missed', today: 'Today', upcoming: 'Coming up' };
const groups: FollowUpGroup[] = ['missed', 'today', 'upcoming'];
const groupTone: Record<FollowUpGroup, Tone> = { missed: 'red', today: 'green', upcoming: 'grey' };

export default function FollowUpScreen() {
  const today = startOfDay(useNow());
  const { appointments, people, contacts } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  // The list only changes with the day, so the clock does not redraw it.
  const list = followUpList(appointments, people, contacts, today);
  const count = (g: FollowUpGroup) => list.filter((f) => f.group === g).length;

  const row = (f: FollowUp) => {
    const p = people.find((x) => x.id === f.appointment.personId);
    if (!p) return null;
    const sub = f.group === 'missed' ? f.detail : f.group === 'today' ? `${clock(f.appointment.at)}, ${bookingLabel[f.appointment.kind].toLowerCase()}` : bookingLabel[f.appointment.kind];
    return (
      <Row
        key={f.appointment.id} left={<Avatar name={p.name} />} title={p.name} sub={sub}
        below={f.group === 'missed' && !f.appointment.noContact ? <FollowTrack item={f} visited={contacts.some((c) => c.appointmentId === f.appointment.id && c.type === 'visit')} /> : null}
        right={<Chip tone={f.tone}>{f.group === 'upcoming' ? shortDate(f.appointment.at) : f.label}</Chip>}
        onPress={() => go(f.group === 'today' ? `/person/${p.id}` : `/follow-up/${f.appointment.id}`)}
      />
    );
  };

  const shown = groups.filter((g) => (filter === 'all' || filter === g) && count(g) > 0);
  return (
    <Screen tabs still={2}>
      <MainBar />
      <Header title="Follow-up" second={count('missed') > 0 ? `${plural(count('missed'), 'missed visit', 'missed visits')}` : 'Nobody is late'} />
      <View style={styles.stats}>
        {groups.map((g) => (
          <Stat
            key={g} value={count(g)} label={titles[g]} tone={groupTone[g]} on={filter === g}
            hint={filter === g ? 'Show all' : `Show only ${titles[g].toLowerCase()}, ${count(g)}`} onPress={() => setFilter(filter === g ? 'all' : g)}
          />
        ))}
      </View>
      {shown.length === 0 ? <Card><Empty icon="calendar" title="Nobody here" body="People appear here when a visit is booked or missed." /></Card> : null}
      {shown.map((g) => {
        const items = list.filter((f) => f.group === g);
        return <Card key={g} title={titles[g]}>{items.map(row)}</Card>;
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({ stats: { flexDirection: 'row', gap: 8 } });
