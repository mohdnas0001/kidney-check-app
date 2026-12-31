export type Sex = 'female' | 'male';
export type Answer = 'yes' | 'no' | 'unsure';
export type PhoneType = 'own' | 'shared' | 'none';

export const RISK_QUESTIONS = [
  'highBloodPressure',
  'diabetes',
  'familyKidneyDisease',
  'ownKidneyProblem',
  'heartDiseaseOrStroke',
] as const;
export type RiskQuestion = (typeof RISK_QUESTIONS)[number];
export type RiskAnswers = Partial<Record<RiskQuestion, Answer>>;

export interface Person {
  id: string;
  /** Code printed on the card, for example HDJ-4827. */
  cardCode: string;
  name: string;
  birthYear: number;
  sex: Sex;
  ward: string;
  landmark: string;
  phoneType: PhoneType;
  phone: string;
  answers: RiskAnswers;
  createdAt: number;
}

export interface Consent {
  test: boolean;
  contact: boolean;
  share: boolean;
  at: number;
}

export type AgreementKey = 'test' | 'contact' | 'share';

/** What the health worker did when they saw it another way than the app. */
export type ReviewChoice = 'measure' | 'clinic' | 'supervisor';
export type ReviewReason = 'unwell' | 'answers' | 'reading' | 'other';

export interface Review {
  choice: ReviewChoice;
  reason: ReviewReason;
  at: number;
  /** The worker took it back. The record of it stays. */
  undoneAt?: number;
}

export interface BpReading {
  systolic: number;
  diastolic: number;
  at: number;
}

export type UrineSample = 'first' | 'morningRepeat';
export type UrineUnit = 'mg/mmol' | 'mg/g';

export interface UrineResult {
  /** Always stored in mg/mmol. */
  acr: number;
  shown: number;
  unit: UrineUnit;
  sample: UrineSample;
  at: number;
}

export interface DelayReasons {
  fever: boolean;
  infection: boolean;
  period: boolean;
}

export type VisitKind = 'first' | 'urineRepeat' | 'bpRecheck';
export type VisitStatus = 'open' | 'finished' | 'emergency' | 'stopped';

export interface Visit {
  id: string;
  personId: string;
  kind: VisitKind;
  /** The booking this visit answers, when the person was expected. */
  appointmentId?: string;
  place: string;
  startedAt: number;
  finishedAt?: number;
  status: VisitStatus;
  consent?: Consent;
  /** The agreements as they were before each change. */
  earlierConsents?: Consent[];
  danger?: Answer;
  answers: RiskAnswers;
  delay?: DelayReasons;
  cupGivenAt?: number;
  cupScannedAt?: number;
  /** The rest timer before the blood pressure reading. */
  restEndsAt?: number;
  /** The urine test timer, and the time after which it can no longer be read. */
  urineReadyAt?: number;
  urineExpiresAt?: number;
  bp: BpReading[];
  urine?: UrineResult;
  resultSeenAt?: number;
  /** Where the health worker decided something else than the app, oldest first. */
  reviews?: Review[];
}

export type BookingKind = 'urine' | 'bp' | 'clinic';
export type BookingStatus = 'booked' | 'done' | 'missed' | 'cancelled';

export interface Barriers {
  transport: boolean;
  cost: boolean;
  family: boolean;
}

export interface Appointment {
  id: string;
  personId: string;
  kind: BookingKind;
  /** Start time, in milliseconds. */
  at: number;
  place: string;
  status: BookingStatus;
  barriers?: Barriers;
  handedToSupervisor?: boolean;
  /** The first date, when the person missed it and got a new one. */
  missedAt?: number;
  /** The person did not agree to be contacted. */
  noContact?: boolean;
}

export type ContactType = 'call' | 'visit';
export type ContactResult =
  | 'willCome'
  | 'noAnswer'
  | 'phoneOff'
  | 'wrongNumber'
  | 'notHome'
  | 'refused'
  | 'moved'
  | 'notFound';

export interface ContactAttempt {
  id: string;
  personId: string;
  appointmentId: string;
  type: ContactType;
  result: ContactResult;
  note: string;
  at: number;
}

export type EmergencyReason = 'dangerSign' | 'veryHighPressure';
export type Transport = 'ambulance' | 'car' | 'keke';
export type ArrivalStatus = 'unknown' | 'arrived' | 'notArrived';

export interface Emergency {
  id: string;
  personId: string;
  visitId: string;
  reason: EmergencyReason;
  startedAt: number;
  calledAt?: number;
  transport?: Transport;
  accompanied: boolean;
  hospitalTold: boolean;
  left: boolean;
  refused: boolean;
  closedAt?: number;
  arrival: ArrivalStatus;
}

export interface Settings {
  patientLanguage: 'ha' | 'en';
  showEnglish: boolean;
  timerSound: boolean;
  fingerprint: boolean;
  /** Short timers so the whole visit can be shown in a few minutes. */
  demoTimers: boolean;
  /** Pretend that there is no internet. */
  offline: boolean;
  notifications: NotificationSettings;
}

export type NotificationCategory = 'emergency' | 'timers' | 'followUp' | 'records' | 'supplies';

export interface NotificationSettings {
  enabled: boolean;
  sound: boolean;
  categories: Record<NotificationCategory, boolean>;
  quietHours: boolean;
  /** Hours of the day, 0 to 23. */
  quietFrom: number;
  quietTo: number;
}

export type Urgency = 'urgent' | 'normal';

export interface AppNotification {
  /** Stable key, so the same fact never makes two alerts. */
  id: string;
  category: NotificationCategory;
  urgency: Urgency;
  /** Shown only inside the unlocked app. */
  title: string;
  body: string;
  /** Shown on the phone's lock screen. Never has a name or a health detail. */
  lockTitle: string;
  lockBody: string;
  href: string;
  personId?: string;
  at: number;
  readAt?: number;
}

export interface Supplies {
  urineTests: number;
  cups: number;
  cards: number;
}

export type SyncKind = 'person' | 'visit' | 'appointment' | 'contact' | 'emergency';

export interface OutboxItem {
  id: string;
  kind: SyncKind;
  recordId: string;
  at: number;
}
