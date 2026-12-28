import * as Battery from 'expo-battery';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Button, Card, Chip, Header, Note, Row, Screen } from '../../components/ui';
import { LOW_STOCK } from '../../domain/notificationPlan';
import { fullDate } from '../../domain/time';
import { useNow } from '../../hooks/useNow';
import { askAlertPermission, readAlertPermission, type AlertPermission } from '../../services/notifications';
import { callNumber } from '../../services/phone';
import { useApp } from '../../store';

export default function KitCheck() {
  const info = useApp((s) => s.info);
  const supplies = useApp((s) => s.supplies);
  const now = useNow();
  const kitReady = useApp((s) => s.kitReady);
  const [battery, setBattery] = useState<number | null>(null);
  const [alerts, setAlerts] = useState<AlertPermission>('unsupported');
  const [monitorOk, setMonitorOk] = useState(false);
  const [called, setCalled] = useState(false);

  useEffect(() => {
    void Battery.getBatteryLevelAsync().then((l) => setBattery(l >= 0 ? Math.round(l * 100) : null)).catch(() => undefined);
    void readAlertPermission().then(setAlerts);
  }, []);

  if (!info) return <Screen><Header title="Check your equipment" back="/place" /></Screen>;
  const { emergencyContact: doctor, kit } = info;
  const expired = kit.urineExpires < now;
  const low = supplies.cups <= LOW_STOCK;
  const ready = () => {
    kitReady();
    router.dismissTo('/queue');
  };

  return (
    <Screen footer={<Button title="Everything is ready" disabled={!doctor.onDuty || expired || !monitorOk} onPress={ready} />}>
      <Header title="Check your equipment" back="/place" />
      <Card title="Before the first person">
        <Row icon="kit" title={`Urine tests: ${supplies.urineTests}`} sub={`Batch ${kit.urineBatch}, expires ${fullDate(kit.urineExpires).replace(/^\w+ /, '')}`} right={<Chip tone={expired ? 'red' : 'green'}>{expired ? 'Expired' : 'Good'}</Chip>} />
        <Row icon="cuff" title="Blood pressure monitor" sub={monitorOk ? `${kit.monitor}, works and is charged` : `Switch on ${kit.monitor} and try it`} right={monitorOk ? <Chip tone="green">Good</Chip> : <Chip tone="dark" label="The monitor works" onPress={() => setMonitorOk(true)}>It works</Chip>} />
        <Row icon="battery" title="Phone battery" sub={battery === null ? 'Check it on your phone' : battery < 30 ? 'Charge it before you start' : 'Enough for the day'} right={<Chip tone={battery === null ? 'grey' : battery < 30 ? 'amber' : 'green'}>{battery === null ? 'Not known' : `${battery}%`}</Chip>} />
        <Row icon="cup" title="Cups and cards" sub={`${supplies.cups} cups, ${supplies.cards} cards left`} right={<Chip tone={low ? 'amber' : 'green'}>{low ? 'Low' : 'Good'}</Chip>} last={alerts === 'unsupported'} />
        {alerts === 'unsupported' ? null : (
          <Row
            icon="bell" title="Alerts" sub={alerts === 'granted' ? 'The app can call you back' : 'You will not hear the timers'} last
            right={alerts === 'granted' ? <Chip tone="green">On</Chip> : <Chip tone="dark" label="Turn on alerts" onPress={() => void askAlertPermission().then(setAlerts)}>Turn on</Chip>}
          />
        )}
      </Card>
      <Card title="Emergency contact on duty" right={<Chip tone={doctor.onDuty ? 'green' : 'red'}>{doctor.onDuty ? 'On duty' : 'Nobody'}</Chip>}>
        <Row icon="hospital" title={doctor.name} sub={`${doctor.hospital}, ${doctor.phone}`} last right={<Chip tone={called ? 'green' : 'dark'} label="Test call" onPress={() => { setCalled(true); void callNumber(doctor.phone); }}>{called ? 'Called' : 'Test call'}</Chip>} />
      </Card>
      <Note>You cannot start without an emergency contact. Test-call the number each morning.</Note>
    </Screen>
  );
}
