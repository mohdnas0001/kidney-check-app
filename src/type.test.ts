import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fonts, type } from './theme';

const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx'));

describe('one standard for all text', () => {
  it('has eight sizes, and every line fits a grid of 2', () => {
    expect([...new Set(Object.values(type).map((t) => t.fontSize))].sort((a, b) => a - b)).toEqual([12, 14, 16, 18, 20, 24, 32, 48]);
    for (const t of Object.values(type)) {
      expect(t.lineHeight % 2).toBe(0);
      expect(t.lineHeight).toBeGreaterThan(t.fontSize);
    }
  });

  it('uses one typeface', () => {
    for (const f of Object.values(fonts)) expect(f).toMatch(/^Inter_/);
  });

  it('is never changed on a screen', () => {
    const own = files.filter((f) => /\b(fontSize|lineHeight|letterSpacing): ?[-\d.]/.test(readFileSync(join('src', f), 'utf8')));
    expect(own).toEqual([]);
  });
});

describe('one standard for all icons', () => {
  it('draws them in one place', () => {
    // These draw a picture or a chart, not an icon.
    const pictures = ['Logo', 'QrCode', 'RingTimer', 'Scale', 'Scanner', 'Seated'].map((f) => join('components', `${f}.tsx`));
    const own = files.filter((f) => f !== join('components', 'Icon.tsx') && !pictures.includes(f) && /react-native-svg|@hugeicons/.test(readFileSync(join('src', f), 'utf8')));
    expect(own).toEqual([]);
  });
});
