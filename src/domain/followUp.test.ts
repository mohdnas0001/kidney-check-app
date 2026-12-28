import { describe, expect, it } from 'vitest';
import { followUpFor, followUpList } from './followUp';
import { atHour } from './time';
import type { Appointment, ContactAttempt } from './types';

const now = new Date(2026, 11, 28, 9, 0).getTime();
const appt = (daysAgo: number, over: Partial<Appointment> = {}): Appointment => ({
  id: 'a1', personId: 'p1', kind: 'urine', at: atHour(now, -daysAgo, 9), place: 'clinic', status: 'booked', ...over,
});
const call = (daysAgo: number, result: ContactAttempt['result'] = 'noAnswer'): ContactAttempt => ({
  id: `c${daysAgo}`, personId: 'p1', appointmentId: 'a1', type: 'call', result, note: '', at: atHour(now, -daysAgo, 10),
});
const phone = { phoneType: 'own' as const };
const action = (a: Appointment, c: ContactAttempt[] = [], p: { phoneType: 'own' | 'none' } = phone) => followUpFor(a, p, c, now).action;

describe('follow-up steps', () => {
  it('calls first, up to three times', () => {
    expect(action(appt(1))).toBe('call');
    expect(action(appt(4), [call(3)])).toBe('callAgain');
    expect(action(appt(6), [call(5), call(4), call(3)])).toBe('homeVisit');
  });
  it('does not call twice on one day', () => expect(action(appt(4), [call(0)])).toBe('wait'));
  it('visits at home from day 8 and tells the supervisor from day 14', () => {
    expect(action(appt(7), [call(6)])).toBe('callAgain');
    expect(action(appt(8), [call(6)])).toBe('homeVisit');
    expect(action(appt(14))).toBe('supervisor');
    expect(action(appt(15, { handedToSupervisor: true }))).toBe('none');
  });
  it('never contacts someone who did not agree to it', () => expect(action(appt(9, { noContact: true }))).toBe('none'));
  it('visits at home when there is no working phone', () => {
    expect(action(appt(1), [], { phoneType: 'none' })).toBe('homeVisit');
    expect(action(appt(2), [call(1, 'wrongNumber')])).toBe('homeVisit');
  });
  it('sorts missed first, then today, then upcoming', () => {
    const list = followUpList([appt(-3, { id: 'up' }), appt(0, { id: 'today' }), appt(2, { id: 'late' })], [], [], now);
    expect(list.map((f) => f.appointment.id)).toEqual(['late', 'today', 'up']);
  });
});
