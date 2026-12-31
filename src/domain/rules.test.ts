import { describe, expect, it } from 'vitest';
import {
  bookingDays, bpStep, classifyBp, classifyUrine, isDanger, isPossibleBp, planResult,
  registrationStop, toBirthYear, toMgPerMmol,
} from './rules';

const now = new Date(2026, 11, 28, 9, 0).getTime();
const bp = (systolic: number, diastolic: number) => ({ systolic, diastolic, at: now });

describe('blood pressure', () => {
  it.each([
    [139, 89, 'normal'], [140, 80, 'raised'], [130, 90, 'raised'],
    [179, 109, 'raised'], [180, 95, 'veryHigh'], [150, 110, 'veryHigh'],
  ] as const)('%i/%i is %s', (s, d, expected) => expect(classifyBp(bp(s, d))).toBe(expected));

  it('rejects impossible readings', () => {
    expect(isPossibleBp(90, 120)).toBe(false);
    expect(isPossibleBp(400, 90)).toBe(false);
    expect(isPossibleBp(NaN, 90)).toBe(false);
    expect(() => classifyBp(bp(80, 80))).toThrow();
  });

  it('asks for a second reading before it calls an emergency', () => {
    expect(bpStep([])).toBe('measure');
    expect(bpStep([bp(186, 112)])).toBe('restAndRepeat');
    expect(bpStep([bp(186, 112), bp(150, 95)])).toBe('done');
    expect(bpStep([bp(186, 112), bp(182, 100)])).toBe('emergency');
    expect(bpStep([bp(148, 92), bp(186, 112)])).toBe('restAndRepeat');
    expect(bpStep([bp(186, 112), bp(150, 95), bp(184, 100)])).toBe('emergency');
  });
});

describe('urine', () => {
  it('repeats a first raised result and sends a repeated one to the clinic', () => {
    expect(classifyUrine(2.9, 'first')).toBe('normal');
    expect(classifyUrine(3, 'first')).toBe('repeat');
    expect(classifyUrine(69.9, 'first')).toBe('repeat');
    expect(classifyUrine(70, 'first')).toBe('clinic');
    expect(classifyUrine(3, 'morningRepeat')).toBe('clinic');
    expect(classifyUrine(1, 'morningRepeat')).toBe('normal');
  });

  it('converts mg/g', () => expect(toMgPerMmol(30, 'mg/g')).toBeCloseTo(3.39, 2));
});

describe('registration', () => {
  it('accepts an age or a year of birth', () => {
    expect(toBirthYear('52', now)).toBe(1974);
    expect(toBirthYear('1974', now)).toBe(1974);
    expect(toBirthYear('', now)).toBeNull();
    expect(toBirthYear('5.5', now)).toBeNull();
    expect(toBirthYear('1905', now)).toBeNull();
  });

  it('stops for children, pregnancy and a missing age', () => {
    expect(registrationStop(null, false, now)).toBe('badAge');
    expect(registrationStop(2010, false, now)).toBe('child');
    expect(registrationStop(1990, true, now)).toBe('pregnant');
    expect(registrationStop(1990, false, now)).toBeNull();
  });

  it('treats "does not know" as danger', () => {
    expect(isDanger('no')).toBe(false);
    expect(isDanger('yes')).toBe(true);
    expect(isDanger('unsure')).toBe(true);
  });
});

describe('result plan', () => {
  const urine = (acr: number, sample: 'first' | 'morningRepeat' = 'first') => ({ acr, shown: acr, unit: 'mg/mmol' as const, sample, at: now });

  it('books two visits when both results are raised', () => {
    const plan = planResult({ bp: [bp(148, 92)], urine: urine(8.4) });
    expect(plan.level).toBe('repeat');
    expect(plan.actions.map((a) => a.kind)).toEqual(['urine', 'bp']);
    expect(plan.actions[1].afterDays).toBeGreaterThanOrEqual(14);
  });

  it('sends a repeated raised result to the clinic', () => {
    const plan = planResult({ bp: [], urine: urine(5, 'morningRepeat') });
    expect(plan.level).toBe('clinic');
    expect(plan.actions[0].kind).toBe('clinic');
  });

  it('books the urine test when it was delayed', () => {
    const plan = planResult({ bp: [bp(120, 80)], delay: { fever: true, infection: false, period: false } });
    expect(plan.actions.map((a) => a.kind)).toEqual(['urine']);
  });

  it('needs nothing when both are normal', () => {
    expect(planResult({ bp: [bp(120, 80)], urine: urine(1) })).toMatchObject({ level: 'normal', actions: [] });
  });

  it('lets the health worker add the clinic, and take that back', () => {
    const ask = { choice: 'clinic', reason: 'unwell', at: now } as const;
    const tests = { bp: [bp(120, 80)], urine: urine(1) };
    const added = planResult({ ...tests, reviews: [ask] });
    expect(added.level).toBe('clinic');
    expect(added.actions.map((a) => a.kind)).toEqual(['clinic']);
    expect(planResult({ ...tests, reviews: [{ ...ask, undoneAt: now }] }).actions).toEqual([]);
    expect(planResult({ bp: [], urine: urine(84), reviews: [ask] }).actions).toHaveLength(1);
  });

  it('never drops what the limits ask for', () => {
    const plan = planResult({ bp: [bp(148, 92)], urine: urine(8.4), reviews: [{ choice: 'clinic', reason: 'other', at: now }] });
    expect(plan.actions.map((a) => a.kind)).toEqual(['clinic', 'urine', 'bp']);
  });

  it('offers working days only', () => {
    const days = bookingDays(now, 14).map((d) => new Date(d).getDay());
    expect(days).toHaveLength(5);
    expect(days).not.toContain(0);
    expect(days).not.toContain(6);
  });
});
