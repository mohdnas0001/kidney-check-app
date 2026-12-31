import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { Toggle } from '../../../../components/form';
import { Line } from '../../../../components/Icon';
import { firstName } from '../../../../components/person';
import { Button, Card, go, Row, Screen, Text } from '../../../../components/ui';
import { bookingLabel } from '../../../../domain/rules';
import { longDate } from '../../../../domain/time';
import { toQueue, withVisit } from '../../../../hooks/visitFlow';
import { colors, tones } from '../../../../theme';
import { isOffline, useApp } from '../../../../store';

export default withVisit(function Finished({ visit, person }) {
  const appointments = useApp((s) => s.appointments);
  const offline = useApp(isOffline);
  const booked = appointments.filter((a) => a.personId === person.id && a.status === 'booked').sort((a, b) => a.at - b.at);
  const [cup, setCup] = useState(false);
  const [dates, setDates] = useState(false);
  const needsCup = booked.some((a) => a.kind === 'urine');

  return (
    <Screen footer={<Button title="Next person" onPress={toQueue} />}>
      <View style={styles.top}>
        <Animated.View entering={ZoomIn.duration(260)} style={styles.sign}><Line name="check" size={30} color={colors.white} width={2} /></Animated.View>
        <Text accessibilityRole="header" variant="display">{booked.length > 0 ? `${firstName(person)} is booked` : `${firstName(person)} is finished`}</Text>
        <Text color={colors.soft}>{offline ? 'Saved on this phone. It will be sent when there is internet.' : 'Saved on this phone. It goes to the clinic by itself.'}</Text>
      </View>
      {booked.length > 0 ? (
        <>
          <Card title="Write this on the card">
            {booked.map((a) => <Row key={a.id} icon={a.kind === 'urine' ? 'cup' : a.kind === 'bp' ? 'cuff' : 'hospital'} title={longDate(a.at)} sub={`${bookingLabel[a.kind]}, ${a.place}`} />)}
          </Card>
          <Card title={`Before ${firstName(person)} leaves`}>
            {needsCup ? <Row icon="cup" title="Clean cup given" right={<Toggle label="Clean cup given" value={cup} on="YES" off="NO" onChange={setCup} />} /> : null}
            <Row icon="card" title="Dates written on the card" right={<Toggle label="Dates written on the card" value={dates} on="YES" off="NO" onChange={setDates} />} />
          </Card>
        </>
      ) : (
        <Card title="What to say"><Row icon="calendar" title="Come back in one year" sub="Sooner for any danger sign" /></Card>
      )}
      <Button title="Show the card" icon="scan" kind="light" compact onPress={() => go(`/card/${visit.personId}`)} />
    </Screen>
  );
});

const styles = StyleSheet.create({
  top: { gap: 12, paddingTop: 28, paddingBottom: 12, paddingHorizontal: 2 },
  sign: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: tones.green.fg },
});
