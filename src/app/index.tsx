import { Redirect } from 'expo-router';
import { useApp } from '../store';
import { firstScreen } from '../store/firstScreen';

/** Opening the app sends the worker to the right first screen. */
export default function Index() {
  const user = useApp((s) => s.user);
  const hasPin = useApp((s) => s.hasPin);
  const first = useApp((s) => firstScreen(s, Date.now()));
  if (!user) return <Redirect href="/sign-in" />;
  if (!hasPin) return <Redirect href="/create-pin" />;
  return <Redirect href={first === '(tabs)' ? '/queue' : `/${first}`} />;
}
