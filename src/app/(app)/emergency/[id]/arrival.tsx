import { firstName, Who } from '../../../../components/person';
import { Button, Card, goBack, Header, Note, Row, Screen } from '../../../../components/ui';
import { clock } from '../../../../domain/time';
import { withEmergency } from '../../../../hooks/visitFlow';
import { success } from '../../../../services/haptics';
import { callNumber } from '../../../../services/phone';
import { useApp } from '../../../../store';

export default withEmergency(function Arrival({ emergency: e, person }) {
  const info = useApp((s) => s.info);
  const updateEmergency = useApp((s) => s.updateEmergency);
  const name = firstName(person);
  const transport = { ambulance: 'by ambulance', car: 'by car', keke: 'by keke' };
  const missing = e.arrival === 'notArrived';

  const arrived = () => {
    updateEmergency(e.id, { arrival: 'arrived' });
    success();
    goBack('/today');
  };

  return (
    <Screen
      footer={
        <>
          <Button title={`Yes, ${name} arrived`} kind="sage" onPress={arrived} />
          {missing ? null : <Button title="No, not at the hospital" kind="light" onPress={() => updateEmergency(e.id, { arrival: 'notArrived' })} />}
        </>
      }
    >
      <Header title={`Did ${name} arrive?`} back="/today" />
      <Who person={person} sub={e.closedAt ? `Left at ${clock(e.closedAt)}${e.transport ? `, ${transport[e.transport]}` : ''}` : undefined} />
      <Card title="Call the hospital first">
        {info ? <Row icon="hospital" title={info.emergencyContact.hospital} sub={info.emergencyContact.phone} last onPress={() => void callNumber(info.emergencyContact.phone)} /> : null}
      </Card>
      {missing ? (
        <>
          <Note tone="red">{`${name} did not reach the hospital. Find out where they are now.`}</Note>
          <Card title="Do this now">
            {person.phoneType !== 'none' ? <Row icon="phone" title={`Call ${name} or the family`} sub={person.phone} onPress={() => void callNumber(person.phone)} /> : null}
            <Row icon="pin" title="Go to the house if nobody answers" sub={`${person.ward} ward, ${person.landmark.toLowerCase()}`} last={!info} />
            {info ? <Row icon="person" title={`Tell your supervisor, ${info.supervisor.name}`} sub={info.supervisor.phone} last onPress={() => void callNumber(info.supervisor.phone)} /> : null}
          </Card>
        </>
      ) : null}
    </Screen>
  );
});
