import { describe, expect, it } from 'vitest';
import { canOpenMore, nextStep, queue } from './flow';
import { MINUTE } from './time';
import { RISK_QUESTIONS, type RiskAnswers, type Visit } from './types';

const now = new Date(2026, 11, 28, 9, 0).getTime();
const allNo = Object.fromEntries(RISK_QUESTIONS.map((q) => [q, 'no'])) as RiskAnswers;
const consent = { test: true, contact: true, share: true, at: now };
const noDelay = { fever: false, infection: false, period: false };

const visit = (over: Partial<Visit> = {}): Visit => ({
  id: 'v1', personId: 'p1', kind: 'first', place: 'clinic', startedAt: now, status: 'open', answers: {}, bp: [], ...over,
});
const testing = (over: Partial<Visit> = {}) =>
  visit({
    consent, danger: 'no', answers: allNo, delay: noDelay,
    restEndsAt: now + 5 * MINUTE, urineReadyAt: now + 5 * MINUTE, urineExpiresAt: now + 10 * MINUTE, ...over,
  });
const urine = { acr: 1, shown: 1, unit: 'mg/mmol' as const, sample: 'first' as const, at: now };

describe('next step', () => {
  it('follows the visit in order', () => {
    expect(nextStep(visit(), now).key).toBe('consent');
    expect(nextStep(visit({ consent }), now).key).toBe('danger');
    expect(nextStep(visit({ consent, danger: 'no' }), now).key).toBe('questions');
    expect(nextStep(visit({ consent, danger: 'no', answers: allNo }), now).key).toBe('delay');
    expect(nextStep(visit({ consent, danger: 'no', answers: allNo, delay: noDelay }), now).key).toBe('collect');
    expect(nextStep(testing(), now)).toMatchObject({ key: 'waiting', until: now + 5 * MINUTE });
    expect(nextStep(testing(), now + 5 * MINUTE).key).toBe('bloodPressure');
  });

  it('puts a urine test that is about to expire before blood pressure', () => {
    expect(nextStep(testing(), now + 9 * MINUTE).key).toBe('urine');
    expect(nextStep(testing(), now + 10 * MINUTE).key).toBe('bloodPressure');
    expect(nextStep(testing({ bp: [{ systolic: 120, diastolic: 80, at: now }] }), now + 10 * MINUTE).key).toBe('urineExpired');
  });

  it('skips urine when the test is delayed', () => {
    const v = testing({ delay: { ...noDelay, fever: true }, urineReadyAt: undefined, urineExpiresAt: undefined, bp: [{ systolic: 120, diastolic: 80, at: now }] });
    expect(nextStep(v, now).key).toBe('result');
  });

  it('asks for a second reading after a very high one', () => {
    const v = testing({ urine, bp: [{ systolic: 190, diastolic: 112, at: now }], restEndsAt: now + 5 * MINUTE });
    expect(nextStep(v, now)).toMatchObject({ key: 'waiting', screen: 'high-reading' });
    expect(nextStep(v, now + 5 * MINUTE).key).toBe('highReading');
  });

  it('only does the needed test on a return visit', () => {
    const repeat = visit({ kind: 'urineRepeat', consent, danger: 'no', answers: allNo, delay: noDelay, urine });
    expect(nextStep(repeat, now).key).toBe('result');
    const recheck = visit({ kind: 'bpRecheck', consent, danger: 'no', answers: allNo });
    expect(nextStep(recheck, now)).toMatchObject({ key: 'collect', label: 'Start rest' });
  });
});

describe('queue', () => {
  it('puts emergencies first and waiting people last', () => {
    const list = queue(
      [testing({ id: 'wait' }), visit({ id: 'new' }), testing({ id: 'bp', restEndsAt: now }), visit({ id: 'red', status: 'emergency' }), visit({ id: 'old', status: 'finished' })],
      now,
    );
    expect(list.map((e) => e.visit.id)).toEqual(['red', 'bp', 'new', 'wait']);
  });

  it('stops at four open people', () => {
    const open = [1, 2, 3, 4].map((n) => visit({ id: `v${n}` }));
    expect(canOpenMore(open)).toBe(false);
    expect(canOpenMore(open.slice(1))).toBe(true);
  });
});
