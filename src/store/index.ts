import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { api, setApiOffline, type DayPack, type Session, type User } from '../api';
import { CLINIC } from '../domain/clinic';
import { mergeDue, planNotifications } from '../domain/notificationPlan';
import { needsBp, needsUrine, timerLengths } from '../domain/flow';
import { bpStep, isDanger, sampleFor, toMgPerMmol } from '../domain/rules';
import { startOfDay } from '../domain/time';
import type {
  AgreementKey, AppNotification, Appointment, Barriers, BookingKind, BpReading, Consent, ContactAttempt, DelayReasons, Emergency,
  EmergencyReason, NotificationSettings, OutboxItem, Person, Review, RiskAnswers, Settings, Supplies, SyncKind, UrineUnit, Visit, VisitKind, Answer,
} from '../domain/types';
import type { PhraseId } from '../i18n/phrases';
import { readToken } from '../services/secure';

export const newId = () => Crypto.randomUUID();

export interface Recording {
  /** File name in the voice folder of the phone. */
  file: string;
  at: number;
  /** Set when a Hausa speaker has listened and agreed. */
  checked: boolean;
}

export interface WorkDay {
  /** Start of the calendar day. */
  date: number;
  startedAt: number;
  placeId: string;
  kitChecked: boolean;
}

type Records = Pick<DayPack, 'people' | 'visits' | 'appointments' | 'contacts' | 'emergencies'>;
type Info = Pick<DayPack, 'places' | 'emergencyContact' | 'supervisor' | 'kit'>;

export interface NewPerson {
  name: string;
  birthYear: number;
  sex: Person['sex'];
  ward: string;
  landmark: string;
  phoneType: Person['phoneType'];
  phone: string;
}

export interface NewBooking {
  kind: BookingKind;
  at: number;
}

export interface AppState extends Records {
  hydrated: boolean;
  user: User | null;
  /** Whose records are on this phone. They stay when the same worker signs in again. */
  dataOwner: string | null;
  /** The first-use screen has been seen. */
  welcomed: boolean;
  hasPin: boolean;
  locked: boolean;
  pinTries: number;

  day: WorkDay | null;
  info: Info | null;
  packLoadedAt: number | null;
  supplies: Supplies;
  outbox: OutboxItem[];
  lastSyncAt: number | null;
  syncing: boolean;
  /** The real connection of the phone. */
  connected: boolean;

  settings: Settings;
  notifications: AppNotification[];
  /** Alerts to show on top of the screen, oldest first. */
  banners: AppNotification[];
  recordings: Partial<Record<PhraseId, Recording>>;

  signedIn(session: Session): void;
  pinCreated(): void;
  lock(): void;
  unlock(): void;
  wrongPin(): number;
  /** Ends the session. Records stay on the phone when the worker only needs a new PIN. */
  endSession(keepRecords: boolean): void;
  welcomeDone(): void;

  loadDay(): Promise<void>;
  startDay(placeId: string): void;
  kitReady(): void;
  setConnected(connected: boolean): void;
  sync(): Promise<number>;

  addPerson(input: NewPerson): Person;
  openVisit(personId: string, appointmentId?: string): string;
  setConsent(visitId: string, consent: Omit<Consent, 'at'>): void;
  /** Changes one agreement at any time after it was given. */
  changeAgreement(personId: string, key: AgreementKey, value: boolean): void;
  addReview(visitId: string, review: Omit<Review, 'at' | 'undoneAt'>): void;
  undoReviews(visitId: string): void;
  stopVisit(visitId: string): void;
  setDanger(visitId: string, answer: Answer): string | null;
  setAnswer(visitId: string, answers: RiskAnswers): void;
  setDelay(visitId: string, delay: DelayReasons): void;
  setCup(visitId: string, step: 'given' | 'scanned'): void;
  startTimers(visitId: string): void;
  restartUrine(visitId: string): void;
  addBp(visitId: string, reading: Omit<BpReading, 'at'>): 'done' | 'restAndRepeat' | string;
  addUrine(visitId: string, shown: number, unit: UrineUnit): void;
  finishVisit(visitId: string, bookings: NewBooking[], barriers: Barriers): void;

  startEmergency(visitId: string, reason: EmergencyReason): string;
  updateEmergency(id: string, change: Partial<Emergency>): void;
  cancelEmergency(id: string): void;
  closeEmergency(id: string, refused?: boolean): void;

  addContact(input: Omit<ContactAttempt, 'id' | 'at'>, newDate?: number): void;
  handToSupervisor(appointmentId: string): void;

  updateSettings(change: Partial<Settings>): void;
  updateNotifications(change: Partial<NotificationSettings>): void;
  tickNotifications(now: number): void;
  readNotification(id: string): void;
  readAllNotifications(): void;
  dismissBanner(id: string): void;

  saveRecording(id: PhraseId, file: string): void;
  deleteRecording(id: PhraseId): void;
  checkRecording(id: PhraseId, checked: boolean): void;
}

const defaultSettings: Settings = {
  patientLanguage: 'ha',
  showEnglish: true,
  timerSound: true,
  fingerprint: false,
  demoTimers: false,
  offline: false,
  notifications: {
    enabled: true,
    sound: true,
    categories: { emergency: true, timers: true, followUp: true, records: true, supplies: true },
    quietHours: true,
    quietFrom: 20,
    quietTo: 7,
  },
};

const empty = {
  user: null, dataOwner: null, welcomed: false, hasPin: false, locked: false, pinTries: 0, day: null, info: null, packLoadedAt: null,
  people: [], visits: [], appointments: [], contacts: [], emergencies: [],
  supplies: { urineTests: 0, cups: 0, cards: 0 }, outbox: [], lastSyncAt: null, syncing: false,
  notifications: [], banners: [],
} satisfies Partial<AppState>;

/** The latest visit where this person was asked for agreement. */
export const lastConsent = (visits: readonly Visit[], personId: string): Visit | undefined =>
  visits.filter((v) => v.personId === personId && v.consent).sort((a, b) => b.startedAt - a.startedAt)[0];

const visitKindFor: Record<BookingKind, VisitKind> = { urine: 'urineRepeat', bp: 'bpRecheck', clinic: 'first' };

export const useApp = create<AppState>()(
  persist(
    (set, get) => {
      /** Marks a record as "not sent yet". One record is only listed once. */
      const queueRecord = (kind: SyncKind, recordId: string) =>
        set((s) => ({
          outbox: [...s.outbox.filter((o) => o.recordId !== recordId), { id: newId(), kind, recordId, at: Date.now() }],
        }));

      const patchVisit = (id: string, change: Partial<Visit>) => {
        set((s) => ({ visits: s.visits.map((v) => (v.id === id ? { ...v, ...change } : v)) }));
        queueRecord('visit', id);
      };

      const patchEmergency = (id: string, change: Partial<Emergency>) => {
        set((s) => ({ emergencies: s.emergencies.map((e) => (e.id === id ? { ...e, ...change } : e)) }));
        queueRecord('emergency', id);
      };

      const patchAppointment = (id: string, change: Partial<Appointment>) => {
        set((s) => ({ appointments: s.appointments.map((a) => (a.id === id ? { ...a, ...change } : a)) }));
        queueRecord('appointment', id);
      };

      const visitById = (id: string) => {
        const visit = get().visits.find((v) => v.id === id);
        if (!visit) throw new Error('This visit is not on the phone');
        return visit;
      };

      const takeOne = (key: keyof Supplies) =>
        set((s) => ({ supplies: { ...s.supplies, [key]: Math.max(0, s.supplies[key] - 1) } }));

      const placeName = () => {
        const { info, day } = get();
        return info?.places.find((p) => p.id === day?.placeId)?.name ?? CLINIC;
      };

      const recordData = (o: OutboxItem) => {
        const s = get();
        const lists = { person: s.people, visit: s.visits, appointment: s.appointments, contact: s.contacts, emergency: s.emergencies };
        return lists[o.kind].find((r) => r.id === o.recordId);
      };

      const lengths = () => timerLengths(get().settings.demoTimers);

      return {
        ...empty,
        hydrated: false,
        connected: true,
        settings: defaultSettings,
        recordings: {},

        signedIn: ({ user }) =>
          set((s) => (s.dataOwner === user.id ? { user, pinTries: 0 } : { ...empty, user, dataOwner: user.id })),
        pinCreated: () => set({ hasPin: true, locked: false, pinTries: 0 }),
        lock: () => set((s) => ({ locked: s.hasPin })),
        unlock: () => set({ locked: false, pinTries: 0 }),
        wrongPin: () => {
          set((s) => ({ pinTries: s.pinTries + 1 }));
          return get().pinTries;
        },
        endSession: (keepRecords) =>
          set((s) => ({
            ...(keepRecords ? { user: null, hasPin: false, locked: false, pinTries: 0, banners: [] } : empty),
            settings: { ...s.settings, fingerprint: false },
          })),
        welcomeDone: () => set({ welcomed: true }),

        loadDay: async () => {
          const pack = await api.loadDay((await readToken()) ?? '');
          const { places, emergencyContact, supervisor, kit, ...rest } = pack;
          const { supplies, ...records } = rest;
          set({ info: { places, emergencyContact, supervisor, kit }, supplies, ...records, packLoadedAt: Date.now(), lastSyncAt: Date.now() });
        },
        startDay: (placeId) => {
          const now = Date.now();
          set({ day: { date: startOfDay(now), startedAt: now, placeId, kitChecked: false } });
        },
        kitReady: () => set((s) => ({ day: s.day && { ...s.day, kitChecked: true } })),
        setConnected: (connected) => set({ connected }),

        sync: async () => {
          if (get().syncing) return 0;
          const sending = get().outbox;
          if (sending.length === 0) {
            set({ lastSyncAt: Date.now() });
            return 0;
          }
          set({ syncing: true });
          try {
            const records = sending.flatMap((o) => {
              const data = recordData(o);
              return data ? [{ outboxId: o.id, kind: o.kind, data }] : [];
            });
            const stored = new Set(await api.sync((await readToken()) ?? '', records));
            const gone = new Set(sending.filter((o) => !recordData(o)).map((o) => o.id));
            set((s) => ({ outbox: s.outbox.filter((o) => !stored.has(o.id) && !gone.has(o.id)), lastSyncAt: Date.now() }));
            return stored.size;
          } finally {
            set({ syncing: false });
          }
        },

        addPerson: (input) => {
          const used = new Set(get().people.map((p) => p.cardCode));
          let number = 4827;
          while (used.has(`HDJ-${number}`)) number += 1;
          const person: Person = { ...input, id: newId(), cardCode: `HDJ-${number}`, answers: {}, createdAt: Date.now() };
          set((s) => ({ people: [person, ...s.people] }));
          queueRecord('person', person.id);
          return person;
        },

        openVisit: (personId, appointmentId) => {
          const s = get();
          const already = s.visits.find((v) => v.personId === personId && v.status === 'open');
          if (already) return already.id;
          const appointment = s.appointments.find((a) => a.id === appointmentId);
          const person = s.people.find((p) => p.id === personId);
          const agreed = lastConsent(s.visits, personId)?.consent;
          const visit: Visit = {
            id: newId(),
            personId,
            kind: appointment ? visitKindFor[appointment.kind] : 'first',
            appointmentId,
            place: placeName(),
            startedAt: Date.now(),
            status: 'open',
            // A return visit keeps the agreement and the answers from the first one. After a no the app asks again.
            consent: appointment && agreed?.test ? agreed : undefined,
            answers: appointment ? (person?.answers ?? {}) : {},
            bp: [],
          };
          set((st) => ({ visits: [visit, ...st.visits] }));
          queueRecord('visit', visit.id);
          return visit.id;
        },

        setConsent: (visitId, consent) => patchVisit(visitId, { consent: { ...consent, at: Date.now() } }),

        changeAgreement: (personId, key, value) => {
          const visit = lastConsent(get().visits, personId);
          if (!visit?.consent || visit.consent[key] === value) return;
          const at = Date.now();
          patchVisit(visit.id, { consent: { ...visit.consent, [key]: value, at }, earlierConsents: [...(visit.earlierConsents ?? []), visit.consent] });
          if (key === 'contact') {
            for (const a of get().appointments) if (a.personId === personId && a.status === 'booked') patchAppointment(a.id, { noContact: !value });
          }
          // Without the first agreement no test goes on.
          if (key === 'test' && !value && visit.status === 'open') patchVisit(visit.id, { status: 'stopped', finishedAt: at });
        },

        addReview: (visitId, review) => patchVisit(visitId, { reviews: [...(visitById(visitId).reviews ?? []), { ...review, at: Date.now() }] }),

        undoReviews: (visitId) => {
          const at = Date.now();
          patchVisit(visitId, { reviews: visitById(visitId).reviews?.map((r) => (r.undoneAt ? r : { ...r, undoneAt: at })) });
        },

        stopVisit: (visitId) => {
          const visit = visitById(visitId);
          set((s) => {
            // Without agreement nothing is kept, not even the new registration.
            const others = s.visits.some((v) => v.personId === visit.personId && v.id !== visitId);
            const booked = s.appointments.some((a) => a.personId === visit.personId);
            const forget = !others && !booked;
            const ids = new Set([visitId, ...(forget ? [visit.personId] : [])]);
            return {
              visits: s.visits.filter((v) => v.id !== visitId),
              people: forget ? s.people.filter((p) => p.id !== visit.personId) : s.people,
              outbox: s.outbox.filter((o) => !ids.has(o.recordId)),
            };
          });
        },

        setDanger: (visitId, answer) => {
          patchVisit(visitId, { danger: answer });
          return isDanger(answer) ? get().startEmergency(visitId, 'dangerSign') : null;
        },

        setAnswer: (visitId, answers) => {
          const visit = visitById(visitId);
          const next = { ...visit.answers, ...answers };
          patchVisit(visitId, { answers: next });
          set((s) => ({ people: s.people.map((p) => (p.id === visit.personId ? { ...p, answers: next } : p)) }));
          queueRecord('person', visit.personId);
        },

        setDelay: (visitId, delay) => patchVisit(visitId, { delay }),

        setCup: (visitId, step) => {
          if (step === 'given') takeOne('cups');
          patchVisit(visitId, step === 'given' ? { cupGivenAt: Date.now() } : { cupScannedAt: Date.now() });
        },

        startTimers: (visitId) => {
          const visit = visitById(visitId);
          const now = Date.now();
          const t = lengths();
          const change: Partial<Visit> = {};
          if (needsBp(visit) && visit.bp.length === 0) change.restEndsAt = now + t.rest;
          if (needsUrine(visit)) {
            takeOne('urineTests');
            change.urineReadyAt = now + t.urineTest;
            change.urineExpiresAt = now + t.urineTest + t.urineWindow;
          }
          patchVisit(visitId, change);
        },

        restartUrine: (visitId) => {
          const now = Date.now();
          const t = lengths();
          takeOne('urineTests');
          patchVisit(visitId, { urineReadyAt: now + t.urineTest, urineExpiresAt: now + t.urineTest + t.urineWindow });
        },

        addBp: (visitId, reading) => {
          const visit = visitById(visitId);
          const now = Date.now();
          const bp = [...visit.bp, { ...reading, at: now }];
          const step = bpStep(bp);
          patchVisit(visitId, { bp, ...(step === 'restAndRepeat' ? { restEndsAt: now + lengths().rest } : {}) });
          if (step === 'emergency') return get().startEmergency(visitId, 'veryHighPressure');
          return step === 'restAndRepeat' ? 'restAndRepeat' : 'done';
        },

        addUrine: (visitId, shown, unit) =>
          patchVisit(visitId, {
            urine: { shown, unit, acr: toMgPerMmol(shown, unit), sample: sampleFor(visitById(visitId)), at: Date.now() },
          }),

        finishVisit: (visitId, bookings, barriers) => {
          const visit = visitById(visitId);
          const made = bookings.map((b): Appointment => ({
            id: newId(), personId: visit.personId, kind: b.kind, at: b.at, place: CLINIC, status: 'booked', barriers,
            ...(visit.consent?.contact === false ? { noContact: true } : {}),
          }));
          if (visit.appointmentId) patchAppointment(visit.appointmentId, { status: 'done' });
          set((s) => ({ appointments: [...s.appointments, ...made] }));
          for (const a of made) queueRecord('appointment', a.id);
          patchVisit(visitId, { status: 'finished', finishedAt: Date.now(), resultSeenAt: Date.now() });
        },

        startEmergency: (visitId, reason) => {
          const visit = visitById(visitId);
          const open = get().emergencies.find((e) => e.visitId === visitId && !e.closedAt);
          if (open) return open.id;
          const emergency: Emergency = {
            id: newId(), personId: visit.personId, visitId, reason, startedAt: Date.now(),
            accompanied: false, hospitalTold: false, left: false, refused: false, arrival: 'unknown',
          };
          set((s) => ({ emergencies: [emergency, ...s.emergencies] }));
          queueRecord('emergency', emergency.id);
          patchVisit(visitId, { status: 'emergency' });
          return emergency.id;
        },

        updateEmergency: patchEmergency,

        cancelEmergency: (id) => {
          const e = get().emergencies.find((x) => x.id === id);
          if (!e) return;
          const visit = visitById(e.visitId);
          set((s) => ({ emergencies: s.emergencies.filter((x) => x.id !== id), outbox: s.outbox.filter((o) => o.recordId !== id) }));
          patchVisit(e.visitId, e.reason === 'dangerSign'
            ? { status: 'open', danger: undefined }
            : { status: 'open', bp: visit.bp.slice(0, -1) });
        },

        closeEmergency: (id, refused = false) => {
          const e = get().emergencies.find((x) => x.id === id);
          if (!e) return;
          const now = Date.now();
          patchEmergency(id, { closedAt: now, refused, left: !refused });
          patchVisit(e.visitId, { status: 'finished', finishedAt: now });
          const appointmentId = get().visits.find((v) => v.id === e.visitId)?.appointmentId;
          if (appointmentId) patchAppointment(appointmentId, { status: 'done' });
        },

        addContact: (input, newDate) => {
          const contact: ContactAttempt = { ...input, id: newId(), at: Date.now() };
          set((s) => ({ contacts: [contact, ...s.contacts] }));
          queueRecord('contact', contact.id);
          if (input.result === 'willCome' && newDate !== undefined) {
            const old = get().appointments.find((a) => a.id === input.appointmentId);
            patchAppointment(input.appointmentId, { at: newDate, missedAt: old?.missedAt ?? old?.at });
          }
          if (input.result === 'refused' || input.result === 'moved') patchAppointment(input.appointmentId, { status: 'cancelled' });
        },

        handToSupervisor: (appointmentId) => patchAppointment(appointmentId, { handedToSupervisor: true }),

        updateSettings: (change) => set((s) => ({ settings: { ...s.settings, ...change } })),
        updateNotifications: (change) =>
          set((s) => ({ settings: { ...s.settings, notifications: { ...s.settings.notifications, ...change } } })),

        tickNotifications: (now) => {
          const s = get();
          if (!s.user || !s.packLoadedAt) return;
          const { centre, fresh } = mergeDue(s.notifications, planFor(s, now), now);
          if (centre === s.notifications) return;
          const unread = new Set(centre.filter((n) => n.readAt === undefined).map((n) => n.id));
          // Before the equipment check is done there is nobody to go back to, and stock is on that screen already.
          const show = s.day?.kitChecked ? fresh.filter((n) => n.category !== 'supplies') : [];
          set({ notifications: centre, banners: [...s.banners.filter((b) => unread.has(b.id)), ...show] });
        },
        readNotification: (id) =>
          set((s) => ({
            notifications: s.notifications.map((n) => (n.id === id && !n.readAt ? { ...n, readAt: Date.now() } : n)),
            banners: s.banners.filter((b) => b.id !== id),
          })),
        readAllNotifications: () =>
          set((s) => ({ notifications: s.notifications.map((n) => (n.readAt ? n : { ...n, readAt: Date.now() })), banners: [] })),
        dismissBanner: (id) => set((s) => ({ banners: s.banners.filter((b) => b.id !== id) })),

        saveRecording: (id, file) => set((s) => ({ recordings: { ...s.recordings, [id]: { file, at: Date.now(), checked: false } } })),
        deleteRecording: (id) => set((s) => ({ recordings: { ...s.recordings, [id]: undefined } })),
        checkRecording: (id, checked) =>
          set((s) => {
            const old = s.recordings[id];
            return old ? { recordings: { ...s.recordings, [id]: { ...old, checked } } } : s;
          }),
      };
    },
    {
      name: 'kidney-check',
      version: 2,
      // Records saved by version 1 still have the old name of the clinic.
      migrate: (saved, from) => (from < 2 ? JSON.parse(JSON.stringify(saved).replaceAll('Hadejia clinic', CLINIC)) : saved),
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated, syncing, banners, connected, locked, ...rest }) => rest,
      onRehydrateStorage: () => (state) => {
        // Opening the app always asks for the PIN.
        useApp.setState({ hydrated: true, locked: state?.hasPin ?? false });
      },
    },
  ),
);

export function planFor(s: AppState, now: number) {
  return planNotifications(
    {
      people: s.people, visits: s.visits, appointments: s.appointments, contacts: s.contacts, emergencies: s.emergencies,
      outbox: s.outbox, supplies: s.supplies, dayStartedAt: s.day?.startedAt ?? null, demoTimers: s.settings.demoTimers,
      settings: s.settings.notifications,
    },
    now,
  );
}

export const isOffline = (s: AppState) => s.settings.offline || !s.connected;

// Keep the mock back end in step with the real connection and the demo switch.
useApp.subscribe((s) => setApiOffline(isOffline(s)));

export const usePerson = (id: string | undefined) => useApp((s) => s.people.find((p) => p.id === id));
export const useVisit = (id: string | undefined) => useApp((s) => s.visits.find((v) => v.id === id));
