import { isSameDay } from '../domain/time';
import type { AppState } from './index';

/** The screen the worker must see first: a short welcome once, then the place and the equipment check each day. */
export function firstScreen({ welcomed, day }: Pick<AppState, 'welcomed' | 'day'>, now: number): 'welcome' | 'place' | 'kit-check' | '(tabs)' {
  if (!welcomed) return 'welcome';
  if (!day || !isSameDay(day.date, now)) return 'place';
  return day.kitChecked ? '(tabs)' : 'kit-check';
}
