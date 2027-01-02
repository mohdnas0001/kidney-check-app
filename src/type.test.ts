import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fonts, type } from './theme';

const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx'));

describe('one standard for all text', () => {
  it('has seven sizes, and every line fits a grid of 2', () => {
    expect([...new Set(Object.values(type).map((t) => t.fontSize))].sort((a, b) => a - b)).toEqual([12, 14, 16, 20, 24, 28, 44]);
    for (const t of Object.values(type)) {
      expect(t.lineHeight % 2).toBe(0);
      expect(t.lineHeight).toBeGreaterThan(t.fontSize);
    }
  });

  it('reads in one typeface and uses the other only for titles, names and numbers', () => {
    const { display, ...words } = fonts;
    expect(display).toMatch(/^Unbounded_/);
    for (const f of Object.values(words)) expect(f).toMatch(/^GoogleSansFlex_/);
    expect(Object.entries(type).filter(([, t]) => t.fontFamily === display).map(([v]) => v)).toEqual(['reading', 'display', 'title', 'heading']);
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
