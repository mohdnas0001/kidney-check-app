import { describe, expect, it } from 'vitest';
import { afterQuiet, mergeDue, planNotifications, unreadCount, type PlanInput } from './notificationPlan';
import { atHour, HOUR, MINUTE } from './time';
import { RISK_QUESTIONS, type NotificationSettings, type RiskAnswers, type Visit } from './types';

const now = new Date(2026, 11, 28, 9, 0).getTime();
const settings: NotificationSettings = {
  enabled: true, sound: true, quietHours: true, quietFrom: 20, quietTo: 7,
  categories: { emergency: true, timers: true, followUp: true, records: true, supplies: true },
};
const person = { id: 'p1', cardCode: 'HDJ-4827', name: 'Hauwa Sani', birthYear: 1974, sex: 'female' as const, ward: 'Sabon Gari', landmark: '', phoneType: 'own' as const, phone: '0800', answers: {}, createdAt: now };
const visit: Visit = {
  id: 'v1', personId: 'p1', kind: 'first', place: 'clinic', startedAt: now, status: 'open', bp: [],
  answers: Object.fromEntries(RISK_QUESTIONS.map((q) => [q, 'no'])) as RiskAnswers,
  delay: { fever: false, infection: false, period: false },
  restEndsAt: now + 5 * MINUTE, urineReadyAt: now + 5 * MINUTE, urineExpiresAt: now + 10 * MINUTE,
};
const input = (over: Partial<PlanInput> = {}): PlanInput => ({
  people: [person], visits: [], appointments: [], contacts: [], emergencies: [], outbox: [],
  supplies: { urineTests: 22, cups: 30, cards: 30 }, dayStartedAt: now, demoTimers: false, settings, ...over,
});
const ids = (i: PlanInput, at = now) => planNotifications(i, at).map((n) => n.id.split(':')[0]);

describe('planned alerts', () => {
  it('plans rest, ready and closing alerts for a running visit', () => {
    const plan = planNotifications(input({ visits: [visit] }), now);
    expect(plan.map((n) => n.id.split(':')[0]).sort()).toEqual(['rest', 'urine', 'urine-closing']);
    expect(plan.find((n) => n.id.startsWith('urine-closing'))).toMatchObject({ urgency: 'urgent', at: now + 9 * MINUTE });
  });

  it('drops an alert as soon as the work is done', () => {
    const done = { ...visit, bp: [{ systolic: 120, diastolic: 80, at: now }], urine: { acr: 1, shown: 1, unit: 'mg/mmol' as const, sample: 'first' as const, at: now } };
    expect(ids(input({ visits: [done] }))).toEqual([]);
    expect(ids(input({ visits: [{ ...visit, status: 'finished' }] }))).toEqual([]);
  });

  it('never puts a name or a health word on the lock screen', () => {
    const plan = planNotifications(input({
      visits: [visit],
      appointments: [1, 9, 15].map((d, i) => ({ id: `a${i}`, personId: 'p1', kind: 'urine' as const, at: atHour(now, -d, 9), place: 'clinic', status: 'booked' as const })),
      emergencies: [{ id: 'e1', personId: 'p1', visitId: 'v0', reason: 'dangerSign', startedAt: now, closedAt: now, accompanied: true, hospitalTold: true, left: true, refused: false, arrival: 'unknown' }],
      outbox: [{ id: 'o1', kind: 'visit', recordId: 'v1', at: now }],
      supplies: { urineTests: 3, cups: 3, cards: 3 },
    }), now);
    expect(plan.length).toBeGreaterThan(8);
    for (const n of plan) expect(`${n.lockTitle} ${n.lockBody}`).not.toMatch(/hauwa|sani|kidney|urine|blood|pressure|reading/i);
  });

  it('checks that a person reached hospital after two hours', () => {
    const e = { id: 'e1', personId: 'p1', visitId: 'v0', reason: 'dangerSign' as const, startedAt: now, closedAt: now, accompanied: true, hospitalTold: true, left: true, refused: false, arrival: 'unknown' as const };
    expect(planNotifications(input({ emergencies: [e] }), now)).toMatchObject([{ at: now + 2 * HOUR, urgency: 'urgent' }]);
    expect(ids(input({ emergencies: [{ ...e, arrival: 'arrived' }] }))).toEqual([]);
  });

  it('respects switches but keeps emergencies on', () => {
    const off = { ...settings, categories: { ...settings.categories, timers: false, emergency: false } };
    const e = { id: 'e1', personId: 'p1', visitId: 'v0', reason: 'dangerSign' as const, startedAt: now, accompanied: false, hospitalTold: false, left: false, refused: false, arrival: 'unknown' as const };
    expect(ids(input({ visits: [visit], emergencies: [e], settings: off }))).toEqual(['emergency-open']);
    expect(ids(input({ visits: [visit], settings: { ...settings, enabled: false } }))).toEqual([]);
  });

  it('moves normal alerts out of quiet hours', () => {
    const night = atHour(now, 0, 22);
    expect(afterQuiet(night, settings)).toBe(atHour(now, 1, 7));
    expect(afterQuiet(atHour(now, 0, 5), settings)).toBe(atHour(now, 0, 7));
    expect(afterQuiet(now, settings)).toBe(now);
    const late = { ...visit, restEndsAt: night, urineReadyAt: night, urineExpiresAt: night + 5 * MINUTE };
    expect(planNotifications(input({ visits: [late] }), night - MINUTE)[0].at).toBe(night);
  });
});

describe('notification centre', () => {
  it('adds each alert once and clears it when it no longer applies', () => {
    const plan = planNotifications(input({ visits: [visit] }), now);
    expect(mergeDue([], plan, now).fresh).toEqual([]);
    const due = mergeDue([], plan, now + 5 * MINUTE);
    expect(due.fresh).toHaveLength(2);
    expect(mergeDue(due.centre, plan, now + 5 * MINUTE).fresh).toHaveLength(0);
    const cleared = mergeDue(due.centre, [], now + 6 * MINUTE);
    expect(unreadCount(cleared.centre)).toBe(0);
  });

  it('does not pop up old alerts', () => {
    const plan = planNotifications(input({ visits: [visit] }), now);
    const late = mergeDue([], plan, now + HOUR);
    expect(late.centre.length).toBe(3);
    expect(late.fresh).toEqual([]);
  });
});
