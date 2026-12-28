import { Redirect } from 'expo-router';

/** An old or wrong link opens the start screen, which sends the person to the right place. */
export default function NotFound() {
  return <Redirect href="/" />;
}
