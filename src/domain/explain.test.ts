import { describe, expect, it } from 'vitest';
import { explainResult } from './explain';
import type { UrineSample, Visit } from './types';

const at = 0;
const urine = (acr: number, sample: UrineSample = 'first') => ({ acr, shown: acr, unit: 'mg/mmol' as const, sample, at });
const explain = (change: Partial<Visit>) => explainResult({ kind: 'first', bp: [], answers: {}, ...change });

describe('why the app says this', () => {
  it('puts each number next to its limit', () => {
    const { reasons } = explain({ bp: [{ systolic: 148, diastolic: 88, at }], urine: urine(8.4) });
    expect(reasons.map((r) => r.title)).toEqual(['148/88 is at or above 140/90', 'Urine albumin 8.4 is 3 or more']);
    expect(explain({ bp: [{ systolic: 120, diastolic: 80, at }], urine: urine(1) }).reasons.map((r) => r.title))
      .toEqual(['120/80 is below 140/90', 'Urine albumin 1 is below 3']);
  });

  it('says when a repeat is skipped and when it is the second time', () => {
    expect(explain({ urine: urine(84) }).reasons[0]).toMatchObject({ title: 'Urine albumin 84 is 70 or more', sub: expect.stringContaining('without a repeat') });
    expect(explain({ urine: urine(5, 'morningRepeat') }).reasons[0].sub).toContain('second time');
  });

  it('says what was not tested', () => {
    expect(explain({ delay: { fever: true, infection: false, period: true } }).gaps).toContain('Urine was not tested today, because of fever and a period.');
    expect(explain({ kind: 'bpRecheck' }).gaps).toContain('Urine was not part of this visit.');
    expect(explain({ kind: 'urineRepeat' }).gaps).toContain('Blood pressure was not part of this visit.');
    expect(explain({}).gaps.at(-1)).toContain('No blood was tested');
  });

  it('says which answers it did not use', () => {
    const { gaps } = explain({ answers: { diabetes: 'yes', highBloodPressure: 'yes', ownKidneyProblem: 'unsure', familyKidneyDisease: 'no' } });
    expect(gaps).toContain('This person said yes to high blood pressure and diabetes. The answers do not change this result.');
    expect(gaps).toContain('This person does not know about a past kidney problem.');
  });
});
