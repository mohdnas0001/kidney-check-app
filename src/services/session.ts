import { api, type Session } from '../api';
import { useApp } from '../store';
import { clearAllAlerts } from './notifications';
import { clearSecrets, readToken, savePin, saveToken } from './secure';

export async function startSession(session: Session): Promise<void> {
  await saveToken(session.token);
  useApp.getState().signedIn(session);
}

export async function createPin(pin: string): Promise<void> {
  await savePin(pin);
  useApp.getState().pinCreated();
}

/** A forgotten PIN, or too many wrong ones: sign in again. The records stay on the phone. */
export async function askToSignInAgain(): Promise<void> {
  await clearSecrets();
  useApp.getState().endSession(true);
}

/** Removes everything about people from this phone. */
export async function signOut(): Promise<void> {
  const token = await readToken();
  if (token) await api.signOut(token).catch(() => undefined);
  await clearAllAlerts();
  await clearSecrets();
  useApp.getState().endSession(false);
}

