/** Small secrets (sign-in token, PIN hash). Uses the phone's secure storage; the web preview uses the browser's. */
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const web = Platform.OS === 'web';
const options: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

const get = async (key: string) => (web ? globalThis.localStorage.getItem(key) : SecureStore.getItemAsync(key, options));
const set = async (key: string, value: string) =>
  web ? globalThis.localStorage.setItem(key, value) : SecureStore.setItemAsync(key, value, options);
const remove = async (key: string) => (web ? globalThis.localStorage.removeItem(key) : SecureStore.deleteItemAsync(key, options));

const TOKEN = 'kidney.token';
const PIN = 'kidney.pin';

export const readToken = () => get(TOKEN);
export const saveToken = (token: string) => set(TOKEN, token);

interface StoredPin {
  salt: string;
  hash: string;
}

const hashPin = (salt: string, pin: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);

export async function savePin(pin: string): Promise<void> {
  const salt = Crypto.randomUUID();
  await set(PIN, JSON.stringify({ salt, hash: await hashPin(salt, pin) } satisfies StoredPin));
}

export async function checkPin(pin: string): Promise<boolean> {
  const raw = await get(PIN);
  if (!raw) return false;
  const stored = JSON.parse(raw) as StoredPin;
  return stored.hash === (await hashPin(stored.salt, pin));
}

export const hasPin = async () => (await get(PIN)) !== null;

export async function clearSecrets(): Promise<void> {
  await Promise.all([remove(TOKEN), remove(PIN)]);
}

/** Refuses PINs that are easy to guess: 1111, 1234, 4321. */
export function isWeakPin(pin: string): boolean {
  const steps = [...pin].slice(1).map((d, i) => Number(d) - Number(pin[i]));
  return steps.every((s) => s === steps[0]) && Math.abs(steps[0]) <= 1;
}
