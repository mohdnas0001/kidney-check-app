import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { api } from '../../api';
import { DEMO_LOGIN } from '../../api/demoData';
import { Brand } from '../../components/Brand';
import { Field } from '../../components/form';
import { Button, Card, Chip, go, Note, Row, Screen } from '../../components/ui';
import { useTask } from '../../hooks/useTask';
import { useAuthFlow } from '../../store/authFlow';

export default function SignIn() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const setRequest = useAuthFlow((s) => s.setRequest);
  const { busy, error, run } = useTask();
  const ready = phone.replace(/\D/g, '').length >= 10 && password.length > 0;

  const submit = () =>
    run(async () => {
      setRequest(await api.signIn(phone, password));
      go('/code');
    });

  return (
    <Screen
      footer={
        <>
          <Button title="Sign in" onPress={submit} disabled={!ready} busy={busy} />
          <Button title="Ask for an account" kind="clear" compact onPress={() => go('/request-account')} />
        </>
      }
    >
      <Brand big title="Kidney check" sub="Sign in with the phone number your supervisor added." />
      <Card pad={12}>
        <View style={styles.fields}>
          <Field label="Phone number" value={phone} onChangeText={setPhone} inputMode="tel" autoComplete="tel" textContentType="telephoneNumber" placeholder="0803 000 0000" returnKeyType="next" />
          <Field label="Password" value={password} onChangeText={setPassword} secret autoCapitalize="none" autoComplete="current-password" textContentType="password" placeholder="Your password" returnKeyType="go" onSubmitEditing={() => ready && submit()} />
        </View>
      </Card>
      {error ? <Note tone="red">{error}</Note> : null}
      <View style={styles.links}>
        <Chip onPress={() => go('/forgot')} label="Forgot password">Forgot password?</Chip>
      </View>
      <Card title="Demo account">
        <Row
          icon="person" title={DEMO_LOGIN.phone} sub={`Password: ${DEMO_LOGIN.password}`} last
          right={<Chip tone="dark" label="Fill in the demo account" onPress={() => { setPhone(DEMO_LOGIN.phone); setPassword(DEMO_LOGIN.password); }}>Fill in</Chip>}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ fields: { gap: 14 }, links: { flexDirection: 'row', justifyContent: 'center' } });
