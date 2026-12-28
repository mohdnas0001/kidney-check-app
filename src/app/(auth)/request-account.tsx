import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { api } from '../../api';
import { Field } from '../../components/form';
import { Button, Card, goBack, Header, Hint, Note, Row, Screen } from '../../components/ui';
import { useTask } from '../../hooks/useTask';

export default function RequestAccount() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [town, setTown] = useState('Hadejia');
  const [sent, setSent] = useState(false);
  const { busy, error, run } = useTask();
  const ready = name.trim().length > 2 && phone.replace(/\D/g, '').length >= 10 && town.trim().length > 1;

  if (sent) {
    return (
      <Screen footer={<Button title="Back to sign in" onPress={() => goBack('/sign-in')} />}>
        <Header title="Request sent" back="/sign-in" />
        <Card title="What happens now">
          <Row icon="person" title="A supervisor checks who you are" />
          <Row icon="message" title="You get a message with your first password" />
          <Row icon="shield" title="You sign in and create your PIN" last />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <Button title="Send request" busy={busy} disabled={!ready} onPress={() => run(async () => { await api.requestAccount({ name: name.trim(), phone, town: town.trim() }); setSent(true); })} />
      }
    >
      <Header title="Ask for an account" back="/sign-in" />
      <Hint>Only trained health workers can use this app, so a supervisor approves each person.</Hint>
      <Card pad={12}>
        <View style={styles.form}>
          <Field label="Your full name" value={name} onChangeText={setName} autoComplete="name" placeholder="Name and surname" />
          <Field label="Phone number" value={phone} onChangeText={setPhone} inputMode="tel" autoComplete="tel" placeholder="0803 000 0000" />
          <Field label="Town or clinic" value={town} onChangeText={setTown} />
        </View>
      </Card>
      {error ? <Note tone="red">{error}</Note> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { gap: 14 } });
