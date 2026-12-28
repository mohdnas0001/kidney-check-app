import { Alert, Platform } from 'react-native';

/** A yes or no question. The browser preview has no native alert, so it uses the browser's own. */
export function confirm(title: string, message: string, yes: string, onYes: () => void, destructive = false): void {
  if (Platform.OS === 'web') {
    if (globalThis.confirm(`${title}\n\n${message}`)) onYes();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: yes, style: destructive ? 'destructive' : 'default', onPress: onYes },
  ]);
}
