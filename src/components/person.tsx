import { View } from 'react-native';
import { ageOf } from '../domain/rules';
import type { Person } from '../domain/types';
import { Avatar, Chip, Text } from './ui';

export const firstName = (p: Person) => p.name.split(' ')[0];
export const ageText = (p: Person) => `${ageOf(p.birthYear, Date.now())} years`;

/** The person's name at the top of each step, so two people are never mixed up. */
export function Who({ person, sub }: { person: Person; sub?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 2 }}>
      <Avatar name={person.name} size={44} />
      <View style={{ flex: 1 }}>
        <Text variant="section">{person.name}</Text>
        <Text variant="small">{sub ?? `${ageText(person)}, card ${person.cardCode}`}</Text>
      </View>
    </View>
  );
}

export function PersonChips({ person }: { person: Person }) {
  const phone = { own: 'Own phone', shared: 'Shared phone', none: 'No phone' }[person.phoneType];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      <Chip>{ageText(person)}</Chip>
      <Chip>{person.sex === 'female' ? 'Female' : 'Male'}</Chip>
      <Chip>{phone}</Chip>
    </View>
  );
}
