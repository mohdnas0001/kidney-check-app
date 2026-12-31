import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { api, type CodeRequest } from '../../api';
import { CODE_LENGTH, CodeInput } from '../../components/CodeInput';
import { DemoMessage } from '../../components/DemoMessage';
import { Field } from '../../components/form';
import { Button, Card, Header, Hint, Note, Screen, Text } from '../../components/ui';
import { useTask } from '../../hooks/useTask';
import { success } from '../../services/haptics';
import { tones } from '../../theme';

const MIN_PASSWORD = 8;

export default function Forgot() {
  const [phone, setPhone] = useState('');
  const [request, setRequest] = useState<CodeRequest | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const { busy, error, run } = useTask();

  if (done) {
    return (
      <Screen footer={<Button title="Sign in" onPress={() => router.dismissTo('/sign-in')} />}>
        <Header title="Password changed" back="/sign-in" />
        <Note tone="green">Your new password is ready. Sign in with it now.</Note>
      </Screen>
    );
  }

  if (!request) {
    return (
      <Screen
        footer={
          <Button title="Send me a code" busy={busy} disabled={phone.replace(/\D/g, '').length < 10} onPress={() => run(async () => setRequest(await api.requestPasswordReset(phone)))} />
        }
      >
        <Header title="Reset your password" back="/sign-in" />
        <Hint>Enter your phone number. If it has an account, we send a code to it.</Hint>
        <Card pad={12}><Field label="Phone number" value={phone} onChangeText={setPhone} inputMode="tel" autoComplete="tel" placeholder="0803 000 0000" autoFocus /></Card>
        {error ? <Note tone="red">{error}</Note> : null}
      </Screen>
    );
  }

  const save = () =>
    run(async () => {
      await api.resetPassword(request.requestId, code, password);
      success();
      setDone(true);
    });

  return (
    <Screen footer={<Button title="Save new password" busy={busy} disabled={code.length < CODE_LENGTH || password.length < MIN_PASSWORD} onPress={save} />}>
      <Header title="Choose a new password" onBack={() => setRequest(null)} />
      <Hint>{`Enter the code we sent to ${request.sentTo}.`}</Hint>
      <Card pad={14}>
        <View style={styles.form}>
          <CodeInput value={code} onChange={setCode} error={!!error} />
          <Field label="New password" value={password} onChangeText={setPassword} secret autoCapitalize="none" autoComplete="new-password" placeholder={`At least ${MIN_PASSWORD} characters`} />
          <Text variant="small" color={password.length >= MIN_PASSWORD ? tones.green.fg : undefined}>{password.length >= MIN_PASSWORD ? 'Long enough' : `${password.length} of ${MIN_PASSWORD} characters`}</Text>
        </View>
      </Card>
      {error ? <Note tone="red">{error}</Note> : null}
      {request.demoCode ? <DemoMessage code={request.demoCode} onUse={setCode} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { gap: 14 } });
