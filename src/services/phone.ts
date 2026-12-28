import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

/** Opens the phone's own call screen. */
export async function callNumber(number: string): Promise<void> {
  // The browser preview cannot call. The number is on the screen.
  if (Platform.OS === 'web') return;
  // A tablet without a SIM cannot call either.
  await Linking.openURL(`tel:${number.replace(/\s/g, '')}`).catch(() => undefined);
}
