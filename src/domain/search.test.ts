import { describe, expect, it } from 'vitest';
import { makeDayPack } from '../api/demoData';
import { findByCard, searchPeople } from './search';

const { people } = makeDayPack(new Date(2026, 11, 28, 9).getTime());
const names = (q: string) => searchPeople(people, q).map((p) => p.name);

describe('search', () => {
  it('finds different spellings of one name', () => {
    expect(names('Hauwa Sani')).toEqual(['Hauwa Sani Musa', 'Hawa’u Sani']);
    expect(names('zaynab')).toEqual(['Zainab Yusuf']);
  });
  it('finds a phone ending and a card', () => {
    expect(names('0104')).toEqual(['Binta Haruna']);
    expect(findByCard(people, ' hdj-3390 ')?.name).toBe('Zainab Yusuf');
  });
  it('returns nothing for nothing', () => {
    expect(names('  ')).toEqual([]);
    expect(names('xyz')).toEqual([]);
  });
});
