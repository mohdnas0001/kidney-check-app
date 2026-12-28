import { useState } from 'react';
import { api } from '../../../api';
import { Button, Card, Header, Hint, Note, Row, Screen } from '../../../components/ui';
import { useTask } from '../../../hooks/useTask';
import { confirm } from '../../../services/confirm';
import { callNumber } from '../../../services/phone';
import { readToken } from '../../../services/secure';
import { useApp } from '../../../store';

export default function LostPhone() {
  const supervisor = useApp((s) => s.info?.supervisor);
  const [sent, setSent] = useState(false);
  const { busy, error, run } = useTask();

  const report = () =>
    confirm('Report a lost phone?', 'Every other phone that uses your account is signed out and its records are removed.', 'Report it', () =>
      void run(async () => {
        await api.reportLostPhone((await readToken()) ?? '');
        setSent(true);
      }), true);

  return (
    <Screen footer={sent ? null : <Button title="Report a lost phone" kind="red" busy={busy} onPress={report} />}>
      <Header title="Lost phone" back="/settings" />
      <Hint>Do this from any phone where you can sign in.</Hint>
      <Card title="What to do">
        {supervisor ? <Row icon="phone" title={`Call ${supervisor.name}`} sub={supervisor.phone} onPress={() => void callNumber(supervisor.phone)} /> : null}
        <Row icon="shield" title="Report it here" sub="The lost phone is signed out" />
        <Row icon="person" title="Sign in on a new phone" sub="Your sent records come back" last />
      </Card>
      {sent ? <Note tone="green">Reported. The other phone is signed out the next time it has internet.</Note> : null}
      {error ? <Note tone="red">{error}</Note> : null}
      <Note>The records on a lost phone stay behind your PIN.</Note>
    </Screen>
  );
}
