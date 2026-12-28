import { Redirect } from 'expo-router';
import { useState } from 'react';
import { api } from '../../api';
import { CODE_LENGTH, CodeInput } from '../../components/CodeInput';
import { DemoMessage } from '../../components/DemoMessage';
import { Button, Card, Header, Hint, Note, Screen } from '../../components/ui';
import { countdown, SECOND } from '../../domain/time';
import { useNow } from '../../hooks/useNow';
import { useTask } from '../../hooks/useTask';
import { startSession } from '../../services/session';
import { useAuthFlow } from '../../store/authFlow';

const RESEND_AFTER = 30 * SECOND;

export default function Code() {
  const { request, setRequest } = useAuthFlow();
  const [code, setCode] = useState('');
  const [sentAt, setSentAt] = useState(() => Date.now());
  const now = useNow();
  const { busy, error, run, clearError } = useTask();

  if (!request) return <Redirect href="/sign-in" />;
  const wait = sentAt + RESEND_AFTER - now;

  const submit = (value: string) =>
    run(async () => {
      try {
        await startSession(await api.verifyCode(request.requestId, value));
        setRequest(null);
      } catch (e) {
        setCode('');
        throw e;
      }
    });

  const change = (value: string) => {
    clearError();
    setCode(value);
    if (value.length === CODE_LENGTH && !busy) void submit(value);
  };

  const resend = () =>
    run(async () => {
      setRequest(await api.resendCode(request.requestId));
      setSentAt(Date.now());
      setCode('');
    });

  return (
    <Screen
      footer={
        <>
          <Button title="Continue" onPress={() => submit(code)} disabled={code.length < CODE_LENGTH} busy={busy} />
          <Button title={wait > 0 ? `Send again in ${countdown(wait)}` : 'Send the code again'} kind="clear" compact disabled={wait > 0 || busy} onPress={resend} />
        </>
      }
    >
      <Header title="Enter the code" back="/sign-in" />
      <Hint>{`We sent a 6-number code to ${request.sentTo}. It works for five minutes.`}</Hint>
      <Card pad={14}><CodeInput value={code} onChange={change} error={!!error} /></Card>
      {error ? <Note tone="red">{error}</Note> : null}
      {request.demoCode ? <DemoMessage code={request.demoCode} onUse={change} /> : null}
    </Screen>
  );
}
