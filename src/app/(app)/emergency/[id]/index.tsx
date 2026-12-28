import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { Icon } from '../../../../components/Icon';
import { firstName } from '../../../../components/person';
import { PlayButton, Talk } from '../../../../components/PlayButton';
import { Button, Panel, Screen, Text } from '../../../../components/ui';
import { confirm } from '../../../../services/confirm';
import { callNumber } from '../../../../services/phone';
import { replaceWith, toNextStep, withEmergency } from '../../../../hooks/visitFlow';
import { useApp } from '../../../../store';
import { colors } from '../../../../theme';

const reasons = { dangerSign: 'A danger sign today', veryHighPressure: 'Very high blood pressure, measured twice' };

export default withEmergency(function EmergencyNow({ emergency, person }) {
  const info = useApp((s) => s.info);
  const visit = useApp((s) => s.visits.find((v) => v.id === emergency.visitId));
  const { updateEmergency, cancelEmergency } = useApp.getState();
  const doctor = info?.emergencyContact;
  const bp = visit?.bp.at(-1);

  const call = () => {
    updateEmergency(emergency.id, { calledAt: Date.now() });
    replaceWith(`/emergency/${emergency.id}/handover`);
    if (doctor) void callNumber(doctor.phone);
  };
  const mistake = () =>
    confirm('Entered by mistake?', 'Only choose this when the last answer was wrong. You will go back to that step.', 'Yes, go back', () => {
      cancelEmergency(emergency.id);
      toNextStep(emergency.visitId);
    });

  return (
    <Screen
      tone="emergency"
      footer={
        <>
          <Button title={`Call ${doctor?.name ?? 'the hospital'}`} icon="call" kind="white" onPress={call} style={styles.call} />
          <Button title="Entered by mistake" kind="clear" color="#FFFFFF" compact onPress={mistake} />
        </>
      }
    >
      <StatusBar style="light" />
      <View style={styles.top}>
        <Icon name="hospital" size={62} />
        <Text accessibilityRole="header" color="#FFFFFF" variant="title" style={styles.title}>Send to hospital now</Text>
        <Text color="#FFFFFF" style={styles.sub}>{`Stop all other tests. Stay with ${firstName(person)} until the car leaves.`}</Text>
      </View>
      <Panel>
        <Talk id="hospitalNow" size={22} />
        <PlayButton ids={['hospitalNow']} />
      </Panel>
      <Panel style={styles.reason}>
        <Text variant="small">Reason</Text>
        <Text variant="section">{reasons[emergency.reason]}</Text>
        {emergency.reason === 'veryHighPressure' && bp ? <Text color={colors.red} variant="number">{`${bp.systolic}/${bp.diastolic}`}</Text> : null}
        {doctor ? <Text variant="small">{`${doctor.hospital}, ${doctor.phone}`}</Text> : null}
      </Panel>
    </Screen>
  );
});

const styles = StyleSheet.create({
  top: { gap: 10, paddingTop: 10, paddingBottom: 6, paddingHorizontal: 6 },
  title: { fontSize: 36, lineHeight: 42, letterSpacing: -0.8 },
  sub: { fontSize: 17, lineHeight: 24 },
  call: { minHeight: 66, borderRadius: 33 },
  reason: { gap: 4 },
});
