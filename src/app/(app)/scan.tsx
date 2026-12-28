import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Field } from '../../components/form';
import { Scanner } from '../../components/Scanner';
import { Button, Card, Chip, go, Header, Note, Row, Screen } from '../../components/ui';
import { findByCard } from '../../domain/search';
import { useApp } from '../../store';
import { replaceWith } from '../../hooks/visitFlow';

export default function Scan() {
  const people = useApp((s) => s.people);
  const [text, setText] = useState('');
  const [problem, setProblem] = useState<string | null>(null);

  const found = (code: string) => {
    const person = findByCard(people, code);
    if (person) replaceWith(`/person/${person.id}`);
    else setProblem(`Card ${code.slice(0, 12)} is not on this phone. Search by name or phone number.`);
  };
  const search = () => go(`/matches?q=${encodeURIComponent(text.trim())}`);

  return (
    <Screen
      footer={
        <>
          <Button title="Search" icon="search" disabled={text.trim().length < 2} onPress={search} />
          <Button title="Add a new person" kind="light" icon="plus" onPress={() => go(`/matches?q=${encodeURIComponent(text.trim())}`)} />
        </>
      }
    >
      <Header title="Find the person" back="/queue" />
      <Scanner onCode={found} hint="Hold the card inside the frame" />
      {problem ? <Note tone="amber">{problem}</Note> : null}
      <Card pad={12}>
        <View style={styles.search}>
          <Field label="Name, card number or last 4 phone numbers" value={text} onChangeText={setText} placeholder="For example Hauwa Sani" autoCapitalize="words" returnKeyType="search" onSubmitEditing={() => text.trim().length >= 2 && search()} />
        </View>
      </Card>
      <Card title="No card to scan?">
        <Row icon="card" title="Use a demo card" sub="Zainab Yusuf, HDJ-3390" last right={<Chip tone="dark" label="Use a demo card" onPress={() => found('HDJ-3390')}>Use</Chip>} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ search: { gap: 12 } });
