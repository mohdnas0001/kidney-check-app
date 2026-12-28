import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Field } from '../../components/form';
import { ageText } from '../../components/person';
import { Avatar, Button, Card, Empty, go, Header, Hint, Note, Row, Screen } from '../../components/ui';
import { phoneEnding, searchPeople } from '../../domain/search';
import { useApp } from '../../store';

export default function Matches() {
  const { q = '' } = useLocalSearchParams<{ q?: string }>();
  const [text, setText] = useState(q);
  const people = useApp((s) => s.people);
  const matches = searchPeople(people, text);
  const enough = text.trim().length >= 2;

  return (
    <Screen footer={<Button title={matches.length > 0 ? 'None of these, add new' : 'Add a new person'} icon="plus" disabled={!enough} onPress={() => go(`/new-person?name=${encodeURIComponent(text.trim())}`)} />}>
      <Header title={matches.length > 0 ? 'Is it one of these?' : 'Check the name first'} back="/scan" />
      <Hint>Check before you add someone new. One person should have one record.</Hint>
      <Card pad={12}><Field label="Name or last 4 phone numbers" value={text} onChangeText={setText} autoCapitalize="words" placeholder="For example Hauwa Sani" /></Card>
      {matches.length > 0 ? (
        <Card title="Close matches">
          {matches.map((p, i) => (
            <Row key={p.id} left={<Avatar name={p.name} />} title={p.name} sub={`${ageText(p)}, ${p.ward}, ${phoneEnding(p)}`} last={i === matches.length - 1} onPress={() => go(`/person/${p.id}`)} />
          ))}
        </Card>
      ) : enough ? (
        <Card><Empty icon="person" title="No match on this phone" body="Try another spelling, or add a new person." /></Card>
      ) : null}
      <Note>Ask for the ward and year of birth. Do not read out health details to check who someone is.</Note>
    </Screen>
  );
}
