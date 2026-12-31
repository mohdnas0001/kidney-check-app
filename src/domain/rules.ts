/**
 * Screening rules, draft 1.
 * NOT for use with real patients until the clinical lead approves every limit in this file.
 */
import { DAY } from './time';
import {
  RISK_QUESTIONS,
  type Answer,
  type Appointment,
  type BookingKind,
  type BpReading,
  type ReviewChoice,
  type ReviewReason,
  type RiskAnswers,
  type UrineResult,
  type UrineSample,
  type UrineUnit,
  type Visit,
} from './types';

export const RULES_VERSION = 'draft-1';

export const LIMITS = {
  adultAge: 18,
  bpVeryHigh: { systolic: 180, diastolic: 110 },
  bpRaised: { systolic: 140, diastolic: 90 },
  acrRaised: 3,
  acrVeryRaised: 70,
  /** mg/g divided by this gives mg/mmol. */
  mgPerGToMgPerMmol: 8.84,
  bpRecheckAfterDays: 14,
  urineRepeatAfterDays: 7,
  delayedUrineAfterDays: 7,
  yearlyCheckDays: 365,
} as const;

const inRange = (n: number, min: number, max: number) => Number.isFinite(n) && n >= min && n <= max;

export type BpOutcome = 'normal' | 'raised' | 'veryHigh';

export function isPossibleBp(systolic: number, diastolic: number): boolean {
  return inRange(systolic, 60, 300) && inRange(diastolic, 30, 200) && diastolic < systolic;
}

export function classifyBp(r: Pick<BpReading, 'systolic' | 'diastolic'>): BpOutcome {
  if (!isPossibleBp(r.systolic, r.diastolic)) throw new Error('Check this blood pressure reading');
  if (r.systolic >= LIMITS.bpVeryHigh.systolic || r.diastolic >= LIMITS.bpVeryHigh.diastolic) return 'veryHigh';
  if (r.systolic >= LIMITS.bpRaised.systolic || r.diastolic >= LIMITS.bpRaised.diastolic) return 'raised';
  return 'normal';
}

/** What to do after the latest reading. A second very high reading is an emergency. */
export type BpStep = 'measure' | 'restAndRepeat' | 'emergency' | 'done';

export function bpStep(readings: readonly BpReading[]): BpStep {
  const last = readings.at(-1);
  if (!last) return 'measure';
  if (classifyBp(last) !== 'veryHigh') return 'done';
  return readings.filter((r) => classifyBp(r) === 'veryHigh').length >= 2 ? 'emergency' : 'restAndRepeat';
}

export const toMgPerMmol = (value: number, unit: UrineUnit) =>
  unit === 'mg/g' ? value / LIMITS.mgPerGToMgPerMmol : value;

export const isPossibleAcr = (acr: number) => inRange(acr, 0, 5000);

export type UrineOutcome = 'normal' | 'repeat' | 'clinic';

export function classifyUrine(acr: number, sample: UrineSample): UrineOutcome {
  if (!isPossibleAcr(acr)) throw new Error('Check this urine result');
  if (acr >= LIMITS.acrVeryRaised) return 'clinic';
  if (acr >= LIMITS.acrRaised) return sample === 'first' ? 'repeat' : 'clinic';
  return 'normal';
}

/** Anything other than a clear "no" is treated as danger. */
export const isDanger = (answer: Answer) => answer !== 'no';

export type RegistrationStop = 'badAge' | 'child' | 'pregnant' | null;

/** Accepts an age ("52") or a year of birth ("1974"). */
export function toBirthYear(input: string, now: number): number | null {
  const n = Number(input.trim());
  if (!input.trim() || !Number.isInteger(n)) return null;
  const year = new Date(now).getFullYear();
  const birthYear = n > 1900 ? n : year - n;
  const age = year - birthYear;
  return age > 0 && age < 120 ? birthYear : null;
}

export const ageOf = (birthYear: number, now: number) => new Date(now).getFullYear() - birthYear;

export function registrationStop(birthYear: number | null, pregnant: boolean, now: number): RegistrationStop {
  if (birthYear === null) return 'badAge';
  if (ageOf(birthYear, now) < LIMITS.adultAge) return 'child';
  if (pregnant) return 'pregnant';
  return null;
}

export const answeredAll = (answers: RiskAnswers) => RISK_QUESTIONS.every((q) => answers[q] !== undefined);

export interface NextAction {
  kind: BookingKind;
  title: string;
  detail: string;
  /** The first day that the booking may be on, counted from today. */
  afterDays: number;
}

export type ResultLevel = 'normal' | 'repeat' | 'clinic';

export interface ResultPlan {
  level: ResultLevel;
  /** Id of the phrase to read to the person. */
  phrase: 'resultNormal' | 'resultRepeat' | 'resultClinic';
  actions: NextAction[];
}

/** True when the health worker asked for the clinic, whatever the tests say. */
export const workerWantsClinic = (visit: Pick<Visit, 'reviews'>) => !!visit.reviews?.some((r) => r.choice === 'clinic' && !r.undoneAt);

/**
 * Turns the finished tests of a visit into the bookings the person needs.
 * The health worker can always add care. Nothing in the app takes away care that a limit asks for.
 */
export function planResult(visit: Pick<Visit, 'bp' | 'urine' | 'delay' | 'reviews'>): ResultPlan {
  const actions: NextAction[] = [];
  let clinicForUrine = false;

  if (visit.urine) {
    const outcome = classifyUrine(visit.urine.acr, visit.urine.sample);
    if (outcome === 'repeat') {
      actions.push({
        kind: 'urine',
        title: 'Early-morning urine test',
        detail: 'On another day, first urine of the morning',
        afterDays: LIMITS.urineRepeatAfterDays,
      });
    } else if (outcome === 'clinic') {
      clinicForUrine = true;
      actions.push({
        kind: 'clinic',
        title: 'Clinic visit for the urine result',
        detail: 'The clinic must confirm it with a laboratory test',
        afterDays: 1,
      });
    }
  } else if (visit.delay && Object.values(visit.delay).some(Boolean)) {
    actions.push({
      kind: 'urine',
      title: 'Urine test on another day',
      detail: 'It was not possible to test today',
      afterDays: LIMITS.delayedUrineAfterDays,
    });
  }

  const last = visit.bp.at(-1);
  if (last && classifyBp(last) !== 'normal') {
    actions.push({
      kind: 'bp',
      title: 'Clinic for blood pressure',
      detail: 'Measure again after at least two weeks',
      afterDays: LIMITS.bpRecheckAfterDays,
    });
  }

  if (!clinicForUrine && workerWantsClinic(visit)) {
    actions.unshift({ kind: 'clinic', title: 'Clinic visit you asked for', detail: 'Added by you, not by the limits', afterDays: 1 });
    return { level: 'clinic', phrase: 'resultClinic', actions };
  }
  if (clinicForUrine) return { level: 'clinic', phrase: 'resultClinic', actions };
  if (actions.length > 0) return { level: 'repeat', phrase: 'resultRepeat', actions };
  return { level: 'normal', phrase: 'resultNormal', actions };
}

export function sampleFor(visit: Pick<Visit, 'kind'>): UrineSample {
  return visit.kind === 'urineRepeat' ? 'morningRepeat' : 'first';
}

export const bookingLabel: Record<BookingKind, string> = {
  urine: 'Early-morning urine test',
  bp: 'Blood pressure recheck',
  clinic: 'Clinic visit',
};

export const reviewChoices: Record<ReviewChoice, string> = {
  measure: 'Measure the blood pressure again',
  clinic: 'Book the clinic as well',
  supervisor: 'Ask my supervisor first',
};

export const reviewReasons: Record<ReviewReason, string> = {
  unwell: 'The person looks or feels unwell',
  answers: 'Because of the health answers',
  reading: 'A reading may be wrong',
  other: 'Another reason',
};

/** The text message never says why the person is coming. */
export const reminderText = (at: number, dayMonth: (at: number) => string) =>
  `You have a health appointment on ${dayMonth(at)}. Please come in the morning.`;

export const urineText = (u: UrineResult) => `${round1(u.acr)} mg/mmol`;
export const round1 = (n: number) => String(Math.round(n * 10) / 10);

/** Working days (Monday to Friday) from the first allowed day. */
export function bookingDays(from: number, afterDays: number, count = 5): number[] {
  const out: number[] = [];
  let at = from + afterDays * DAY;
  while (out.length < count) {
    const day = new Date(at).getDay();
    if (day !== 0 && day !== 6) out.push(at);
    at += DAY;
  }
  return out;
}

export const isLate = (a: Appointment, startOfToday: number) => a.status === 'booked' && a.at < startOfToday;
