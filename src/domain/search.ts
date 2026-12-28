import type { Person } from './types';

/** Lower case, without marks: "Hawa’u" and "Hawau" are the same. */
export const normalise = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ɓ/g, 'b').replace(/ɗ/g, 'd').replace(/ƙ/g, 'k').replace(/[^a-z0-9 ]/g, '').trim();

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** 0 is no match. Spelling of names changes a lot, so near matches count too. */
function wordScore(query: string, word: string): number {
  if (word === query) return 3;
  if (query.length >= 2 && word.startsWith(query)) return 2;
  if (query.length < 4) return 0;
  const close = query.length >= 5 && query.slice(0, 2) === word.slice(0, 2) ? 2 : 1;
  return distance(query, word) <= close ? 1 : 0;
}

export function searchPeople(people: readonly Person[], text: string, limit = 8): Person[] {
  const digits = text.replace(/\D/g, '');
  const words = normalise(text).split(' ').filter(Boolean);
  if (words.length === 0) return [];
  return people
    .map((person) => {
      if (digits.length >= 4 && (person.phone.replace(/\D/g, '').endsWith(digits) || person.cardCode.endsWith(digits))) return { person, score: 100 };
      const names = normalise(person.name).split(' ');
      const scores = words.map((w) => Math.max(...names.map((n) => wordScore(w, n))));
      return { person, score: scores.every((s) => s > 0) ? scores.reduce((a, b) => a + b, 0) : 0 };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.person.name.localeCompare(b.person.name))
    .slice(0, limit)
    .map((r) => r.person);
}

export const findByCard = (people: readonly Person[], code: string) =>
  people.find((p) => p.cardCode.toUpperCase() === code.trim().toUpperCase());

/** The last four numbers are enough to check a person, without showing the whole number. */
export const phoneEnding = (p: Person) => (p.phoneType === 'none' ? 'no phone' : `ends ${p.phone.replace(/\D/g, '').slice(-4)}`);
