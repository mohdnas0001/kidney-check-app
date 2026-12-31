import { describe, expect, it } from 'vitest';
import { classifyBp, classifyUrine } from './rules';
import { placeOn, SCALES, zoneOf } from './scales';

const tone = (zones: Parameters<typeof zoneOf>[0], value: number) => zones[zoneOf(zones, value)].tone;
const bpTone = { normal: 'green', raised: 'amber', veryHigh: 'red' } as const;

describe('result scales', () => {
  it('gives the same answer as the blood pressure rules for every top number', () => {
    for (let n = 80; n <= 260; n++) expect(tone(SCALES.top, n)).toBe(bpTone[classifyBp({ systolic: n, diastolic: 60 })]);
  });
  it('gives the same answer as the blood pressure rules for every bottom number', () => {
    for (let n = 40; n <= 130; n++) expect(tone(SCALES.bottom, n)).toBe(bpTone[classifyBp({ systolic: 135, diastolic: n })]);
  });
  it('gives the same answer as the urine rules for a first test', () => {
    const urineTone = { normal: 'green', repeat: 'amber', clinic: 'red' } as const;
    for (const n of [0, 1.4, 2.9, 3, 8.4, 69.9, 70, 300]) expect(tone(SCALES.urine, n)).toBe(urineTone[classifyUrine(n, 'first')]);
  });
  it('keeps the marker on the scale and moves it up with the number', () => {
    expect(placeOn(SCALES.urine, 0)).toBe(0);
    expect(placeOn(SCALES.urine, 3)).toBeCloseTo(1 / 3);
    expect(placeOn(SCALES.top, 60)).toBe(0);
    expect(placeOn(SCALES.top, 300)).toBe(1);
    expect(placeOn(SCALES.top, 150)).toBeGreaterThan(placeOn(SCALES.top, 139));
  });
});
