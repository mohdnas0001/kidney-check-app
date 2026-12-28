/**
 * Works out every alert that should exist, from the records on the phone.
 * It has no side effects: the notification service compares this list with what
 * is already scheduled, then adds, moves or cancels alerts. That way a finished
 * task can never leave an old alert behind, and no alert is ever sent twice.
 */
import { bpStep } from './rules';
import { needsBp, needsUrine, timerLengths } from './flow';
import { followUpFor } from './followUp';
import { atHour, dayMonth, HOUR, MINUTE, plural, startOfDay } from './time';
import type {
  AppNotification, Appointment, ContactAttempt, Emergency, NotificationCategory,
  NotificationSettings, OutboxItem, Person, Supplies, Visit,
} from './types';

export interface PlanInput {
  people: readonly Person[];
  visits: readonly Visit[];
  appointments: readonly Appointment[];
  contacts: readonly ContactAttempt[];
  emergencies: readonly Emergency[];
  outbox: readonly OutboxItem[];
  supplies: Supplies;
  dayStartedAt: number | null;
  demoTimers: boolean;
  settings: NotificationSettings;
}

export type PlannedNotification = Omit<AppNotification, 'readAt'>;

/** The morning summary comes at 08:30. */
const MORNING = { hour: 8, minute: 30 };
const DAYS_AHEAD = 7;
export const LOW_STOCK = 10;

/** These two always come through at once: someone is waiting for them. */
const ignoresQuietHours = (n: PlannedNotification) => n.urgency === 'urgent' || n.category === 'timers';

export function isQuiet(at: number, s: NotificationSettings): boolean {
  if (!s.quietHours || s.quietFrom === s.quietTo) return false;
  const h = new Date(at).getHours();
  return s.quietFrom < s.quietTo ? h >= s.quietFrom && h < s.quietTo : h >= s.quietFrom || h < s.quietTo;
}

export function afterQuiet(at: number, s: NotificationSettings): number {
  if (!isQuiet(at, s)) return at;
  const end = atHour(at, 0, s.quietTo);
  return end > at ? end : atHour(at, 1, s.quietTo);
}

/** Emergency alerts cannot be switched off one by one. */
export const isCategoryOn = (c: NotificationCategory, s: NotificationSettings) =>
  s.enabled && (c === 'emergency' || s.categories[c]);

export function planNotifications(input: PlanInput, now: number): PlannedNotification[] {
  const out: PlannedNotification[] = [];
  const people = new Map(input.people.map((p) => [p.id, p]));
  const first = (id: string) => people.get(id)?.name.split(' ')[0] ?? 'this person';
  const full = (id: string) => people.get(id)?.name ?? 'this person';
  const lengths = timerLengths(input.demoTimers);

  for (const v of input.visits) {
    if (v.status !== 'open') continue;
    const step = bpStep(v.bp);
    if (needsBp(v) && v.restEndsAt !== undefined && (step === 'measure' || step === 'restAndRepeat')) {
      const again = step === 'restAndRepeat';
      out.push({
        id: `rest:${v.id}:${v.restEndsAt}`,
        category: 'timers',
        urgency: again ? 'urgent' : 'normal',
        title: again ? `Measure ${first(v.personId)} again` : `${first(v.personId)} has rested`,
        body: again ? 'The first reading was very high.' : 'Take the blood pressure now.',
        lockTitle: 'A rest timer has finished',
        lockBody: 'Open the app to see who is ready.',
        href: `/visit/${v.id}/blood-pressure`,
        personId: v.personId,
        at: v.restEndsAt,
      });
    }
    if (needsUrine(v) && !v.urine && v.urineReadyAt !== undefined && v.urineExpiresAt !== undefined) {
      out.push({
        id: `urine:${v.id}:${v.urineReadyAt}`,
        category: 'timers',
        urgency: 'normal',
        title: `${first(v.personId)}’s urine test is ready`,
        body: 'Read the number before the time runs out.',
        lockTitle: 'A test is ready to read',
        lockBody: 'Open the app to read it in time.',
        href: `/visit/${v.id}/urine`,
        personId: v.personId,
        at: v.urineReadyAt,
      });
      out.push({
        id: `urine-closing:${v.id}:${v.urineReadyAt}`,
        category: 'timers',
        urgency: 'urgent',
        title: `Read ${first(v.personId)}’s urine test now`,
        body: 'After this the test is not valid and must be done again.',
        lockTitle: 'A test is about to expire',
        lockBody: 'Open the app and read it now.',
        href: `/visit/${v.id}/urine`,
        personId: v.personId,
        at: v.urineExpiresAt - lengths.urineWarning,
      });
    }
  }

  for (const e of input.emergencies) {
    if (e.refused) continue;
    if (!e.closedAt) {
      out.push({
        id: `emergency-open:${e.id}`,
        category: 'emergency',
        urgency: 'urgent',
        title: `${full(e.personId)} has not left yet`,
        body: 'Tell the hospital and confirm how the person is going.',
        lockTitle: 'An emergency is still open',
        lockBody: 'Open the app now.',
        href: `/emergency/${e.id}/handover`,
        personId: e.personId,
        at: e.startedAt + 10 * MINUTE,
      });
    } else if (e.arrival === 'unknown') {
      out.push({
        id: `arrival:${e.id}`,
        category: 'emergency',
        urgency: 'urgent',
        title: `Did ${full(e.personId)} arrive?`,
        body: 'Call the hospital to check.',
        lockTitle: 'An urgent check is due',
        lockBody: 'Open the app to see it.',
        href: `/emergency/${e.id}/arrival`,
        personId: e.personId,
        at: e.closedAt + 2 * HOUR,
      });
    }
  }

  const booked = input.appointments.filter((a) => a.status === 'booked');
  for (let d = 0; d < DAYS_AHEAD; d++) {
    const at = atHour(now, d, MORNING.hour, MORNING.minute);
    const due = booked.map((a) => followUpFor(a, people.get(a.personId), input.contacts, at));
    const calls = due.filter((f) => f.action === 'call' || f.action === 'callAgain').length;
    if (calls > 0) {
      out.push({
        id: `calls:${startOfDay(at)}`,
        category: 'followUp',
        urgency: 'normal',
        title: `${plural(calls, 'person', 'people')} to call today`,
        body: 'They missed a visit. Call before the queue gets busy.',
        lockTitle: 'You have calls to make today',
        lockBody: 'Open the app to see the list.',
        href: '/follow-up',
        at,
      });
    }
    const expected = due.filter((f) => f.group === 'today').length;
    if (d > 0 && expected > 0) {
      out.push({
        id: `expected:${startOfDay(at)}`,
        category: 'followUp',
        urgency: 'normal',
        title: `${plural(expected, 'person', 'people')} expected today`,
        body: `Booked for ${dayMonth(at)}.`,
        lockTitle: 'People are booked for today',
        lockBody: 'Open the app to see the list.',
        href: '/follow-up',
        at: at - 45 * MINUTE,
      });
    }
    for (const f of due) {
      if (f.action !== 'homeVisit' && f.action !== 'supervisor') continue;
      const id = `${f.action}:${f.appointment.id}`;
      if (out.some((n) => n.id === id)) continue;
      const home = f.action === 'homeVisit';
      out.push({
        id,
        category: 'followUp',
        urgency: home ? 'normal' : 'urgent',
        title: home ? `Visit ${full(f.appointment.personId)} at home` : `Tell your supervisor about ${full(f.appointment.personId)}`,
        body: `The visit was due on ${dayMonth(f.appointment.at)}.`,
        lockTitle: home ? 'A home visit is due' : 'A follow-up needs your supervisor',
        lockBody: 'Open the app to see who.',
        href: `/follow-up/${f.appointment.id}`,
        personId: f.appointment.personId,
        at,
      });
    }
  }

  const oldest = input.outbox.reduce<OutboxItem | null>((a, b) => (!a || b.at < a.at ? b : a), null);
  if (oldest) {
    out.push({
      id: `unsent:${oldest.id}`,
      category: 'records',
      urgency: 'normal',
      title: `${plural(input.outbox.length, 'record')} not sent yet`,
      body: 'They are safe on this phone. Connect to the internet to send them.',
      lockTitle: 'Some records are not sent yet',
      lockBody: 'Connect to the internet to send them.',
      href: '/today',
      at: oldest.at + 4 * HOUR,
    });
  }

  if (input.dayStartedAt !== null) {
    const stock: [keyof Supplies, string][] = [['urineTests', 'urine tests'], ['cups', 'cups'], ['cards', 'cards']];
    for (const [key, label] of stock) {
      if (input.supplies[key] > LOW_STOCK) continue;
      out.push({
        id: `low:${key}:${startOfDay(input.dayStartedAt)}`,
        category: 'supplies',
        urgency: 'normal',
        title: `Only ${input.supplies[key]} ${label} left`,
        body: 'Ask your supervisor for more.',
        lockTitle: 'Some supplies are low',
        lockBody: 'Open the app to see which.',
        href: '/today',
        at: input.dayStartedAt,
      });
    }
  }

  return out
    .filter((n) => isCategoryOn(n.category, input.settings))
    .map((n) => (ignoresQuietHours(n) ? n : { ...n, at: afterQuiet(n.at, input.settings) }))
    .sort((a, b) => a.at - b.at);
}

export interface MergeResult {
  /** The notification centre after the update, newest first. */
  centre: AppNotification[];
  /** Alerts that came due just now and should show on screen. */
  fresh: AppNotification[];
}

const FRESH_FOR = 2 * MINUTE;
const KEEP_FOR = 30 * 24 * HOUR;

/** Moves alerts that are due into the notification centre and closes the ones that no longer apply. */
export function mergeDue(centre: readonly AppNotification[], plan: readonly PlannedNotification[], now: number): MergeResult {
  const planned = new Map(plan.map((p) => [p.id, p]));
  const known = new Set(centre.map((n) => n.id));
  let changed = false;

  const kept: AppNotification[] = [];
  for (const n of centre) {
    if (now - n.at > KEEP_FOR) {
      changed = true;
      continue;
    }
    const p = planned.get(n.id);
    if (!p && n.readAt === undefined) {
      kept.push({ ...n, readAt: now });
      changed = true;
    } else if (p && n.readAt === undefined && (p.title !== n.title || p.body !== n.body)) {
      kept.push({ ...n, title: p.title, body: p.body });
      changed = true;
    } else {
      kept.push(n);
    }
  }

  const added = plan.filter((p) => p.at <= now && !known.has(p.id)).map((p): AppNotification => ({ ...p }));
  if (added.length === 0 && !changed) return { centre: centre as AppNotification[], fresh: [] };
  return {
    centre: [...added, ...kept].sort((a, b) => b.at - a.at),
    fresh: added.filter((n) => now - n.at <= FRESH_FOR),
  };
}

export const unreadCount = (centre: readonly AppNotification[]) => centre.filter((n) => n.readAt === undefined).length;
