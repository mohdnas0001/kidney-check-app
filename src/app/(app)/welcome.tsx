import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Toggle } from '../../components/form';
import { Brand } from '../../components/Brand';
import { Assure, Button, Card, Chip, Note, Row, Screen } from '../../components/ui';
import { askBiometrics, canUseBiometrics } from '../../services/biometrics';
import { askAlertPermission, askExactPermission, readAlertPermission, readExactPermission, type AlertPermission, type ExactPermission } from '../../services/notifications';
import { useApp } from '../../store';

export default function Welcome() {
  const fingerprint = useApp((s) => s.settings.fingerprint);
  const { updateSettings, welcomeDone } = useApp.getState();
  const [alerts, setAlerts] = useState<AlertPermission>('ask');
  const [exact, setExact] = useState<ExactPermission>('notNeeded');
  const [canFinger, setCanFinger] = useState(false);

  useEffect(() => {
    void readAlertPermission().then(setAlerts);
    void readExactPermission().then(setExact);
    void canUseBiometrics().then(setCanFinger);
  }, []);

  const finish = () => {
    welcomeDone();
    router.replace('/place');
  };

  const right =
    alerts === 'granted' ? <Chip tone="green">On</Chip>
    : alerts === 'ask' ? <Chip tone="main" label="Turn on alerts" onPress={() => void askAlertPermission().then(setAlerts)}>Turn on</Chip>
    : <Chip tone="amber">{alerts === 'blocked' ? 'Blocked' : 'On your phone'}</Chip>;

  return (
    <Screen footer={<Button title="Continue" onPress={finish} />}>
      <Brand big title="Let the app call you back" sub="You can help the next person while a timer runs. The app tells you when to return." />
      <Card title="Quick settings">
        <Row icon="bell" title="Alerts" sub="Timers, emergencies, calls to make" right={right} />
        {exact === 'notNeeded' ? null : (
          <Row
            icon="clock" title="Timers on the exact minute" sub="Without this, an alert can come late"
            right={exact === 'granted' ? <Chip tone="green">On</Chip> : <Chip tone="main" label="Allow exact timers" onPress={() => void askExactPermission().then(setExact)}>Allow</Chip>}
          />
        )}
        <Row
          icon="finger" title="Open with fingerprint or face" sub={canFinger ? 'Your PIN still works' : 'Not set up on this phone'}
          right={<Toggle label="Open with fingerprint or face" value={fingerprint} disabled={!canFinger} onChange={(on) => void (on ? askBiometrics() : Promise.resolve(false)).then((ok) => updateSettings({ fingerprint: ok }))} />}
        />
      </Card>
      {alerts === 'blocked' ? <Note tone="amber">Alerts are blocked. Open your phone settings, choose Kidney check, and allow notifications.</Note> : null}
      <Assure icon="shield" title="Their health stays private" body="Alerts on the lock screen never show a name or a health detail." />
    </Screen>
  );
}
