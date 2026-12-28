import { bpStep, answeredAll, planResult } from './rules';
import { MINUTE, SECOND } from './time';
import type { Tone } from '../theme';
import type { Visit } from './types';

/** How many people one worker may have open at the same time. */
export const MAX_OPEN = 4;

export interface TimerLengths {
  rest: number;
  urineTest: number;
  /** How long the finished urine test can still be read. */
  urineWindow: number;
  /** The last-chance alert comes this long before the window closes. */
  urineWarning: number;
}

export const REAL_TIMERS: TimerLengths = {
  rest: 5 * MINUTE,
  urineTest: 5 * MINUTE,
  urineWindow: 5 * MINUTE,
  urineWarning: MINUTE,
};

export const DEMO_TIMERS: TimerLengths = {
  rest: 20 * SECOND,
  urineTest: 30 * SECOND,
  urineWindow: 90 * SECOND,
  urineWarning: 30 * SECOND,
};

export const timerLengths = (demo: boolean) => (demo ? DEMO_TIMERS : REAL_TIMERS);

export type StepKey =
  | 'handover'
  | 'consent'
  | 'danger'
  | 'questions'
  | 'delay'
  | 'collect'
  | 'bloodPressure'
  | 'highReading'
  | 'urine'
  | 'urineExpired'
  | 'waiting'
  | 'result';

export interface Step {
  key: StepKey;
  /** Last part of the route, under /visit/[id]/. */
  screen: string;
  label: string;
  detail: string;
  tone: Tone;
  /** Lower comes first in the queue. */
  priority: number;
  /** Set while a timer runs. */
  until?: number;
}

export const wasDelayed = (v: Visit) => !!v.delay && Object.values(v.delay).some(Boolean);
export const needsBp = (v: Visit) => v.kind !== 'urineRepeat';
export const needsUrine = (v: Visit) => v.kind !== 'bpRecheck' && !wasDelayed(v);

/** The single next thing to do for a person. Every screen and the queue use this. */
export function nextStep(v: Visit, now: number): Step {
  if (v.status === 'emergency') {
    return { key: 'handover', screen: 'handover', label: 'Emergency', detail: 'Send to hospital now', tone: 'red', priority: 0 };
  }
  if (!v.consent) {
    return { key: 'consent', screen: 'consent', label: 'Start', detail: 'Just arrived', tone: 'dark', priority: 70 };
  }
  if (v.danger === undefined) {
    return { key: 'danger', screen: 'danger', label: 'Danger check', detail: 'Agreed to the test', tone: 'dark', priority: 60 };
  }
  if (!answeredAll(v.answers)) {
    return { key: 'questions', screen: 'questions', label: 'Ask questions', detail: 'Questions not finished', tone: 'dark', priority: 61 };
  }
  if (v.kind !== 'bpRecheck' && !v.delay) {
    return { key: 'delay', screen: 'delay', label: 'Urine today?', detail: 'Check if urine can be tested', tone: 'dark', priority: 51 };
  }

  const urineOpen = needsUrine(v) && !v.urine;
  if (urineOpen && v.urineReadyAt === undefined) {
    return { key: 'collect', screen: 'collect', label: 'Collect urine', detail: 'Cup not tested yet', tone: 'dark', priority: 50 };
  }

  const ready: Step[] = [];
  const timers: number[] = [];

  if (needsBp(v)) {
    const step = bpStep(v.bp);
    if (step === 'measure' || step === 'restAndRepeat') {
      const again = step === 'restAndRepeat';
      if (v.restEndsAt === undefined) {
        ready.push({ key: 'collect', screen: 'collect', label: 'Start rest', detail: 'Five minutes of rest first', tone: 'dark', priority: 49 });
      } else if (now >= v.restEndsAt) {
        ready.push({
          key: again ? 'highReading' : 'bloodPressure',
          screen: 'blood-pressure',
          label: again ? 'Measure again' : 'Take blood pressure',
          detail: again ? 'First reading was very high' : 'Rest finished',
          tone: again ? 'red' : 'amber',
          priority: again ? 10 : 20,
        });
      } else {
        timers.push(v.restEndsAt);
      }
    }
  }

  if (urineOpen && v.urineReadyAt !== undefined && v.urineExpiresAt !== undefined) {
    if (now >= v.urineExpiresAt) {
      ready.push({ key: 'urineExpired', screen: 'urine', label: 'Test again', detail: 'The urine test was not read in time', tone: 'red', priority: 25 });
    } else if (now >= v.urineReadyAt) {
      const closing = v.urineExpiresAt - now <= (v.urineExpiresAt - v.urineReadyAt) * 0.4;
      ready.push({ key: 'urine', screen: 'urine', label: 'Read urine', detail: 'Test ready to read', tone: closing ? 'red' : 'amber', priority: closing ? 15 : 30 });
    } else {
      timers.push(v.urineReadyAt);
    }
  }

  if (ready.length > 0) return ready.sort((a, b) => a.priority - b.priority)[0];
  if (timers.length > 0) {
    const both = timers.length === 2;
    const resting = v.restEndsAt !== undefined && now < v.restEndsAt && needsBp(v);
    const again = bpStep(v.bp) === 'restAndRepeat';
    return {
      key: 'waiting',
      screen: again && resting ? 'high-reading' : 'collect',
      label: 'Wait',
      detail: both ? 'Resting and testing' : resting ? 'Resting' : 'Urine test running',
      tone: 'grey',
      priority: 80,
      until: Math.min(...timers),
    };
  }
  return { key: 'result', screen: 'result', label: 'Give result', detail: 'All tests finished', tone: 'green', priority: 40 };
}

export interface QueueEntry {
  visit: Visit;
  step: Step;
}

export const isOpen = (v: Visit) => v.status === 'open' || v.status === 'emergency';

export function queue(visits: readonly Visit[], now: number): QueueEntry[] {
  return visits
    .filter(isOpen)
    .map((visit) => ({ visit, step: nextStep(visit, now) }))
    .sort(
      (a, b) =>
        a.step.priority - b.step.priority ||
        (a.step.until ?? 0) - (b.step.until ?? 0) ||
        a.visit.startedAt - b.visit.startedAt,
    );
}

/** People who need the worker now, so not the ones a timer is running for. */
export const needYou = (entries: readonly QueueEntry[]) => entries.filter((e) => e.step.key !== 'waiting').length;

export const canOpenMore = (visits: readonly Visit[]) => visits.filter((v) => v.status === 'open').length < MAX_OPEN;

/** Bookings still to be made before the visit can be closed. */
export const bookingsNeeded = (v: Visit) => planResult(v).actions;
