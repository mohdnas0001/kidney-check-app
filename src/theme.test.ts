import { describe, expect, it } from 'vitest';
import { colors, fade, tones } from './theme';

/** Contrast as WCAG 2.2 measures it, from 1 to 21. */
function contrast(a: string, b: string): number {
  const light = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const surfaces = { page: colors.bg, card: colors.card, cell: colors.inner, tile: colors.tile };

describe('words are easy to read', () => {
  it.each(Object.entries(surfaces))('on the %s', (_, surface) => {
    expect(contrast(colors.ink, surface)).toBeGreaterThanOrEqual(7);
    expect(contrast(colors.soft, surface)).toBeGreaterThanOrEqual(5.5);
  });

  it.each(Object.entries(tones))('on a %s label', (_, t) => {
    expect(contrast(t.fg, t.bg)).toBeGreaterThanOrEqual(7);
  });

  it('on buttons', () => {
    expect(contrast(colors.onAct, colors.act)).toBeGreaterThanOrEqual(7);
    expect(contrast(colors.onRed, colors.red)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.onRed, colors.redDeep)).toBeGreaterThanOrEqual(7);
    expect(contrast(colors.disabledInk, colors.disabled)).toBeGreaterThanOrEqual(4.5);
  });

  it('on light blue', () => {
    expect(contrast(colors.ink, colors.sky)).toBeGreaterThanOrEqual(7);
    expect(contrast(colors.ink, colors.skySoft)).toBeGreaterThanOrEqual(7);
    expect(contrast(colors.skyInk, colors.sky)).toBeGreaterThanOrEqual(5.5);
  });

  it('on red', () => {
    expect(contrast(colors.onRedSoft, colors.redDeep)).toBeGreaterThanOrEqual(5.5);
  });
});

describe('shapes that carry meaning can be seen', () => {
  it.each(Object.entries(surfaces))('on the %s', (_, surface) => {
    expect(contrast(colors.field, surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(colors.faint, surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(colors.blue, surface)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([tones.red.solid, tones.amber.solid, tones.green.solid])('result colour %s on a white cell', (c) => {
    expect(contrast(c, colors.inner)).toBeGreaterThanOrEqual(3);
  });
});

it('fades a colour without changing it', () => {
  expect(fade('#7AC2FF', 0.5)).toBe('rgba(122,194,255,0.5)');
});
