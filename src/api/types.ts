import type {
  Appointment, ContactAttempt, Emergency, Person, Supplies, SyncKind, Visit,
} from '../domain/types';

export interface User {
  id: string;
  name: string;
  role: string;
  town: string;
  phone: string;
}

export interface Session {
  user: User;
  token: string;
}

export interface CodeRequest {
  /** Pass this back with the code. */
  requestId: string;
  /** Phone number with the middle hidden. */
  sentTo: string;
  expiresAt: number;
  /** Only the mock back end returns this, so the app can be shown without real text messages. */
  demoCode?: string;
}

export type PlaceKind = 'clinic' | 'home' | 'mosque' | 'market';

export interface Place {
  id: string;
  kind: PlaceKind;
  name: string;
  detail: string;
  assigned: boolean;
}

export interface EmergencyContact {
  name: string;
  hospital: string;
  phone: string;
  onDuty: boolean;
}

export interface DayPack {
  places: Place[];
  emergencyContact: EmergencyContact;
  supervisor: { name: string; phone: string };
  supplies: Supplies;
  kit: { urineBatch: string; urineExpires: number; monitor: string };
  people: Person[];
  visits: Visit[];
  appointments: Appointment[];
  contacts: ContactAttempt[];
  emergencies: Emergency[];
}

export interface SyncRecord {
  outboxId: string;
  kind: SyncKind;
  data: Person | Visit | Appointment | ContactAttempt | Emergency;
}

export interface FreePlaces {
  day: number;
  left: number;
}

export type ApiErrorCode =
  | 'offline'
  | 'wrongLogin'
  | 'tooManyTries'
  | 'wrongCode'
  | 'codeExpired'
  | 'unknownPhone'
  | 'weakPassword'
  | 'signedOut';

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Everything the app asks of a server.
 * To connect the real back end, write one object with these methods and return it from `src/api/index.ts`.
 */
export interface Api {
  /** Checks the phone and password, then sends a code by text message. */
  signIn(phone: string, password: string): Promise<CodeRequest>;
  resendCode(requestId: string): Promise<CodeRequest>;
  verifyCode(requestId: string, code: string): Promise<Session>;
  requestPasswordReset(phone: string): Promise<CodeRequest>;
  resetPassword(requestId: string, code: string, password: string): Promise<void>;
  requestAccount(input: { name: string; phone: string; town: string }): Promise<void>;
  signOut(token: string): Promise<void>;
  /** Everything the worker needs for the day, so the app can then work without internet. */
  loadDay(token: string): Promise<DayPack>;
  freePlaces(kind: Appointment['kind'], days: number[]): Promise<FreePlaces[]>;
  /** Returns the ids that the server has stored. */
  sync(token: string, records: SyncRecord[]): Promise<string[]>;
  reportLostPhone(token: string): Promise<void>;
}
