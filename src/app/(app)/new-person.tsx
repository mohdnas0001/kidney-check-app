import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Field, Segmented } from '../../components/form';
import { Button, Card, Header, Note, Screen, Text } from '../../components/ui';
import { canOpenMore, MAX_OPEN } from '../../domain/flow';
import { registrationStop, toBirthYear } from '../../domain/rules';
import type { PhoneType, Sex } from '../../domain/types';
import { useNow } from '../../hooks/useNow';
import { toNextStep, toQueue } from '../../hooks/visitFlow';
import { fonts } from '../../theme';
import { useApp } from '../../store';

const stopText = {
  child: 'This check is for adults. Refer anyone under 18 to the clinic.',
  pregnant: 'Refer her to antenatal care today. Do not continue here.',
  badAge: 'Enter a correct age or year of birth.',
};

const Label = ({ children }: { children: string }) => <Text variant="small" style={styles.label}>{children}</Text>;

export default function NewPerson() {
  const { name: given = '' } = useLocalSearchParams<{ name?: string }>();
  const [name, setName] = useState(/\d/.test(given) ? '' : given);
  const [age, setAge] = useState('');
  const [ward, setWard] = useState('');
  const [landmark, setLandmark] = useState('');
  const [sex, setSex] = useState<Sex | null>(null);
  const [pregnant, setPregnant] = useState<boolean | null>(null);
  const [phoneType, setPhoneType] = useState<PhoneType | null>(null);
  const [phone, setPhone] = useState('');
  const { addPerson, openVisit } = useApp.getState();
  const room = useApp((s) => canOpenMore(s.visits));

  const now = useNow();
  const birthYear = toBirthYear(age, now);
  const typedAge = age.length >= 2;
  const stop = registrationStop(birthYear, sex === 'female' && pregnant === true, now);
  const shownStop = stop === 'badAge' && !typedAge ? null : stop;
  const phoneOk = phoneType === 'none' || (phoneType !== null && phone.replace(/\D/g, '').length >= 10);
  const complete = name.trim().length > 2 && ward.trim().length > 1 && sex !== null && (sex === 'male' || pregnant !== null) && phoneOk;
  const hardStop = shownStop === 'child' || shownStop === 'pregnant';

  const save = () => {
    if (!complete || stop !== null || birthYear === null || sex === null || phoneType === null) return;
    const person = addPerson({
      name: name.trim().replace(/\s+/g, ' '), birthYear, sex, ward: ward.trim(), landmark: landmark.trim(), phoneType,
      phone: phoneType === 'none' ? '' : phone.trim(),
    });
    toNextStep(openVisit(person.id));
  };

  return (
    <Screen
      footer={
        hardStop ? <Button title="Stop here, save nothing" kind="red" onPress={toQueue} />
        : <Button title={room ? 'Save and continue' : `${MAX_OPEN} people are open, finish one first`} disabled={!complete || stop !== null || !room} onPress={save} />
      }
    >
      <Header title="New person" back="/matches" />
      <Card title="Who they are" pad={10}>
        <View style={styles.form}>
          <Field label="Full name" value={name} onChangeText={setName} autoCapitalize="words" placeholder="Name and surname" />
          <View style={styles.two}>
            <Field label="Age or year of birth" value={age} onChangeText={(t) => setAge(t.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="52 or 1974" />
            <Field label="Ward" value={ward} onChangeText={setWard} autoCapitalize="words" placeholder="Sabon Gari" />
          </View>
          <Field label="Nearest landmark" value={landmark} onChangeText={setLandmark} placeholder="Behind the central mosque" />
          <View>
            <Label>Sex</Label>
            <Segmented label="Sex" options={[{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }]} value={sex} onChange={setSex} />
          </View>
          {sex === 'female' ? (
            <View>
              <Label>Pregnant now?</Label>
              <Segmented label="Pregnant now" options={[{ value: false, label: 'No' }, { value: true, label: 'Yes' }]} value={pregnant} onChange={setPregnant} />
            </View>
          ) : null}
        </View>
      </Card>
      {shownStop ? <Note tone={hardStop ? 'red' : 'amber'}>{stopText[shownStop]}</Note> : null}
      {hardStop ? null : (
        <Card title="How to reach them" pad={10}>
          <View style={styles.form}>
            <Segmented label="Whose phone" options={[{ value: 'own', label: 'Own' }, { value: 'shared', label: 'Shared' }, { value: 'none', label: 'No phone' }]} value={phoneType} onChange={setPhoneType} />
            {phoneType === 'own' || phoneType === 'shared' ? <Field label="Phone number" value={phone} onChangeText={setPhone} inputMode="tel" placeholder="0803 000 0000" /> : null}
            {phoneType === 'shared' ? <Note>Messages to a shared phone never say what the visit is for.</Note> : null}
            {phoneType === 'none' ? <Note>Dates go on the card. A missed visit is followed up at home.</Note> : null}
          </View>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: 14 },
  two: { flexDirection: 'row', gap: 10 },
  label: { fontFamily: fonts.medium, paddingHorizontal: 4, paddingBottom: 5 },
});
