/**
 * Alerts from the phone itself, so the worker is called back even when the app is closed.
 * They are planned on the phone and need no internet.
 * `planNotifications` decides what should exist. This file only makes the phone match that list.
 */
import * as Notifications from 'expo-notifications';
import { AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications';
import { Platform } from 'react-native';
import type { PlannedNotification } from '../domain/notificationPlan';

const supported = Platform.OS !== 'web';
/** iOS keeps at most 64 planned alerts per app. */
const MAX_PLANNED = 50;

export type AlertPermission = 'granted' | 'ask' | 'blocked' | 'unsupported';

type Channel = 'urgent' | 'timers' | 'today';
const channelFor = (n: PlannedNotification): Channel =>
  n.urgency === 'urgent' ? 'urgent' : n.category === 'timers' ? 'timers' : 'today';

export async function setUpNotifications(): Promise<void> {
  if (!supported) return;
  // While the app is open it shows its own banner, which may use names because the app is unlocked.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }),
  });
  if (Platform.OS !== 'android') return;
  const common = { lockscreenVisibility: AndroidNotificationVisibility.PUBLIC, lightColor: '#0B5FA5' };
  await Promise.all([
    Notifications.setNotificationChannelAsync('urgent', { ...common, name: 'Urgent', description: 'Emergencies and tests about to expire', importance: AndroidImportance.MAX, vibrationPattern: [0, 300, 150, 300, 150, 300] }),
    Notifications.setNotificationChannelAsync('timers', { ...common, name: 'Timers', description: 'Rest and urine test timers', importance: AndroidImportance.HIGH, vibrationPattern: [0, 250, 150, 250] }),
    Notifications.setNotificationChannelAsync('today', { ...common, name: 'Work for today', description: 'Calls, home visits, records and supplies', importance: AndroidImportance.DEFAULT }),
  ]);
}

const toPermission = (p: Notifications.NotificationPermissionsStatus): AlertPermission =>
  p.granted ? 'granted' : p.canAskAgain ? 'ask' : 'blocked';

export const readAlertPermission = async (): Promise<AlertPermission> =>
  supported ? toPermission(await Notifications.getPermissionsAsync()) : 'unsupported';

export const askAlertPermission = async (): Promise<AlertPermission> =>
  supported ? toPermission(await Notifications.requestPermissionsAsync()) : 'unsupported';

/**
 * From Android 12 a phone may deliver an alert late unless the person allows exact alarms.
 * Android 14 and newer start with this turned off. iPhones do not have this setting.
 */
export type ExactPermission = 'granted' | 'ask' | 'notNeeded';

const toExact = (p: Notifications.PermissionResponse): ExactPermission =>
  p.granted ? 'granted' : p.canAskAgain ? 'ask' : 'notNeeded';

export const readExactPermission = async (): Promise<ExactPermission> =>
  Platform.OS === 'android' ? toExact(await Notifications.getExactAlarmPermissionsAsync()) : 'notNeeded';

/** Opens the phone's own settings page and waits for the person to come back. */
export async function askExactPermission(): Promise<ExactPermission> {
  if (Platform.OS !== 'android') return 'notNeeded';
  const result = toExact(await Notifications.requestExactAlarmPermissionsAsync());
  forgetPlannedAlerts();
  return result;
}

/** What the phone has planned now: alert id and its time. */
let planned: Map<string, number> | null = null;
let queue: Promise<void> = Promise.resolve();

async function loadPlanned(): Promise<Map<string, number>> {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  return new Map(all.map((r) => [r.identifier, Number(r.content.data?.at ?? 0)]));
}

async function applyPlan(plan: readonly PlannedNotification[], sound: boolean): Promise<void> {
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  planned ??= await loadPlanned();
  const current = planned;
  const now = Date.now();
  const wanted = new Map(plan.filter((n) => n.at > now).slice(0, MAX_PLANNED).map((n) => [n.id, n]));

  for (const id of [...current.keys()]) {
    if (wanted.has(id)) continue;
    await Notifications.cancelScheduledNotificationAsync(id);
    current.delete(id);
  }
  for (const [id, n] of wanted) {
    if (current.get(id) === n.at) continue;
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: {
        title: n.lockTitle,
        body: n.lockBody,
        sound: sound || n.urgency === 'urgent' ? 'default' : false,
        data: { id: n.id, href: n.href, at: n.at },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.at, channelId: channelFor(n), delivery: n.category === 'timers' ? 'alarmClock' : 'bestEffort' },
    });
    current.set(id, n.at);
  }
}

/** Runs one update at a time, so two quick changes cannot leave a double alert. */
export function syncPlannedAlerts(plan: readonly PlannedNotification[], sound: boolean): Promise<void> {
  if (!supported) return Promise.resolve();
  queue = queue.then(() => applyPlan(plan, sound)).catch((e: unknown) => console.warn('Alerts could not be planned', e));
  return queue;
}

/** Used when a setting changes how every alert is made. */
export const forgetPlannedAlerts = () => {
  planned = new Map();
};

export async function clearAllAlerts(): Promise<void> {
  if (!supported) return;
  planned = new Map();
  await Promise.all([Notifications.cancelAllScheduledNotificationsAsync(), Notifications.dismissAllNotificationsAsync(), Notifications.setBadgeCountAsync(0)]);
}

export async function showUnread(count: number): Promise<void> {
  if (!supported) return;
  await Notifications.setBadgeCountAsync(count).catch(() => false);
  if (count === 0) await Notifications.dismissAllNotificationsAsync();
}

export const useAlertResponse = supported ? Notifications.useLastNotificationResponse : () => undefined;
