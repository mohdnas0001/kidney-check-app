import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator } from 'react-native';
import type { PlaceKind } from '../../api';
import type { IconName } from '../../components/Icon';
import { Button, Card, Chip, Header, Hint, Note, Row, Screen } from '../../components/ui';
import { clock, fullDate } from '../../domain/time';
import { useNow } from '../../hooks/useNow';
import { useTask } from '../../hooks/useTask';
import { useApp } from '../../store';
import { colors } from '../../theme';

const icons: Record<PlaceKind, IconName> = { clinic: 'hospital', home: 'home', mosque: 'mosque', market: 'market' };

export default function PlaceScreen() {
  const now = useNow();
  const info = useApp((s) => s.info);
  const loadedAt = useApp((s) => s.packLoadedAt);
  const { loadDay, startDay } = useApp.getState();
  const { error, run } = useTask();

  // The list is only fetched once. A real server would send the changes since the last time.
  useEffect(() => {
    if (!loadedAt) void run(loadDay);
  }, [loadedAt, loadDay, run]);

  const start = (id: string) => {
    startDay(id);
    router.push('/kit-check');
  };
  const assigned = info?.places.find((p) => p.assigned);

  return (
    <Screen footer={assigned ? <Button title={`Start at ${assigned.name}`} onPress={() => start(assigned.id)} /> : error ? <Button title="Try again" onPress={() => void run(loadDay)} /> : null}>
      <Header title="Where are you today?" />
      <Hint>{fullDate(now)}</Hint>
      {info ? (
        <Card title="Your places">
          {info.places.map((p, i) => (
            <Row key={p.id} icon={icons[p.kind]} title={p.name} sub={p.detail} last={i === info.places.length - 1} onPress={() => start(p.id)} right={p.assigned ? <Chip tone="green">Assigned</Chip> : undefined} />
          ))}
        </Card>
      ) : null}
      <Card title="Ready for no internet">
        {loadedAt ? (
          <Row icon="cloud" title="Your list is on this phone" sub={`Updated at ${clock(loadedAt)}`} last right={<Chip tone="green">Saved</Chip>} />
        ) : (
          <Row icon="cloud" title={error ? 'Your list is not on this phone yet' : 'Getting your list'} sub="You need internet for this step only" last right={error ? <Chip tone="red">Not saved</Chip> : <ActivityIndicator color={colors.sageDark} />} />
        )}
      </Card>
      {error ? <Note tone="red">{error}</Note> : null}
    </Screen>
  );
}
