import type { Tone } from '../theme';
import { daysBetween, isSameDay, plural, startOfDay } from './time';
import type { Appointment, ContactAttempt, Person } from './types';

/** Calls first, then a home visit, then the supervisor. */
export const FOLLOW_UP = { maxCalls: 3, homeVisitDay: 8, supervisorDay: 14 } as const;

export type FollowUpGroup = 'missed' | 'today' | 'upcoming';
export type FollowUpAction = 'call' | 'callAgain' | 'homeVisit' | 'supervisor' | 'wait' | 'none';

export interface FollowUp {
  appointment: Appointment;
  group: FollowUpGroup;
  daysLate: number;
  calls: number;
  action: FollowUpAction;
  label: string;
  detail: string;
  tone: Tone;
}

export function followUpFor(
  appointment: Appointment,
  person: Pick<Person, 'phoneType'> | undefined,
  contacts: readonly ContactAttempt[],
  now: number,
): FollowUp {
  const mine = contacts.filter((c) => c.appointmentId === appointment.id);
  const calls = mine.filter((c) => c.type === 'call').length;
  const daysLate = Math.max(0, daysBetween(appointment.at, now));
  const base = { appointment, daysLate, calls };

  if (appointment.at >= startOfDay(now)) {
    const today = isSameDay(appointment.at, now);
    return { ...base, group: today ? 'today' : 'upcoming', action: 'none', label: today ? 'Expected' : 'Booked', detail: '', tone: today ? 'green' : 'grey' };
  }

  const late = `${plural(daysLate, 'day')} late`;
  const called = calls === 0 ? 'not called yet' : calls === 1 ? 'called once' : `called ${calls} times`;
  const missed = { ...base, group: 'missed' as const, detail: `${late}, ${called}` };

  if (appointment.noContact) return { ...missed, action: 'none', label: 'Do not contact', tone: 'grey' };
  if (appointment.handedToSupervisor) return { ...missed, action: 'none', label: 'With supervisor', tone: 'grey' };
  if (daysLate >= FOLLOW_UP.supervisorDay) return { ...missed, action: 'supervisor', label: 'Supervisor', tone: 'red' };

  const badNumber = mine.some((c) => c.result === 'wrongNumber');
  const canCall = person?.phoneType !== 'none' && !badNumber && calls < FOLLOW_UP.maxCalls;
  if (!canCall || daysLate >= FOLLOW_UP.homeVisitDay) return { ...missed, action: 'homeVisit', label: 'Home visit', tone: 'red' };

  if (mine.some((c) => isSameDay(c.at, now))) return { ...missed, action: 'wait', label: 'Called today', tone: 'grey' };
  return calls === 0
    ? { ...missed, action: 'call', label: 'Call today', tone: 'amber' }
    : { ...missed, action: 'callAgain', label: 'Call again', tone: 'amber' };
}

export function followUpList(
  appointments: readonly Appointment[],
  people: readonly Person[],
  contacts: readonly ContactAttempt[],
  now: number,
): FollowUp[] {
  const byId = new Map(people.map((p) => [p.id, p]));
  const order: Record<FollowUpGroup, number> = { missed: 0, today: 1, upcoming: 2 };
  return appointments
    .filter((a) => a.status === 'booked')
    .map((a) => followUpFor(a, byId.get(a.personId), contacts, now))
    .sort((a, b) => order[a.group] - order[b.group] || b.daysLate - a.daysLate || a.appointment.at - b.appointment.at);
}
