import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { Icon } from '../../../../components/Icon';
import { firstName } from '../../../../components/person';
import { PlayButton, Talk } from '../../../../components/PlayButton';
import { Pulse } from '../../../../components/Pulse';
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
        <View style={styles.mark}><Pulse size={68} color="#FFFFFF"><View style={styles.sign}><Icon name="hospital" size={34} color={colors.redDeep} /></View></Pulse></View>
        <Text accessibilityRole="header" color="#FFFFFF" variant="display" style={styles.title}>Send to hospital now</Text>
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
  top: { gap: 8, paddingTop: 30, paddingBottom: 12, paddingHorizontal: 4 },
  mark: { paddingBottom: 22, paddingLeft: 10 },
  sign: { width: 68, height: 68, borderRadius: 34, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 40, lineHeight: 44, letterSpacing: -1.6 },
  sub: { fontSize: 17, lineHeight: 24 },
  call: { minHeight: 64 },
  reason: { gap: 4 },
});
