export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December',
];

const pad = (n: number) => String(n).padStart(2, '0');

export function startOfDay(at: number): number {
  const d = new Date(at);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Adds calendar days and sets the hour, so a clock change never moves the visit. */
export function atHour(base: number, addDays: number, hour: number, minute = 0): number {
  const d = new Date(base);
  d.setDate(d.getDate() + addDays);
  d.setHours(hour, minute, 0, 0);
  return d.getTime();
}

/** Whole calendar days from `from` to `to`. */
export function daysBetween(from: number, to: number): number {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY);
}

export const isSameDay = (a: number, b: number) => startOfDay(a) === startOfDay(b);

export function clock(at: number): string {
  const d = new Date(at);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function shortDate(at: number): string {
  const d = new Date(at);
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
}

export function dayMonth(at: number): string {
  const d = new Date(at);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export const weekday = (at: number) => DAYS[new Date(at).getDay()];

export const longDate = (at: number) => `${weekday(at)} ${dayMonth(at)}`;

/** Short enough for the large words at the top of a small phone. */
export const headDate = (at: number) => `${weekday(at)} ${shortDate(at)}`;

export const fullDate = (at: number) => `${longDate(at)} ${new Date(at).getFullYear()}`;

/** 272000 becomes "4:32". Never goes below zero. */
export function countdown(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / SECOND));
  return `${Math.floor(s / 60)}:${pad(s % 60)}`;
}

export function ago(at: number, now: number): string {
  const ms = now - at;
  if (ms < MINUTE) return 'Just now';
  if (ms < HOUR) return `${Math.floor(ms / MINUTE)} min ago`;
  if (isSameDay(at, now)) return clock(at);
  const days = daysBetween(at, now);
  if (days === 1) return `Yesterday, ${clock(at)}`;
  return `${shortDate(at)}, ${clock(at)}`;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
