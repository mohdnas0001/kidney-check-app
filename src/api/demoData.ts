/** Made-up people for the demo. None of them is real. Dates are always counted from today. */
import { CLINIC } from '../domain/clinic';
import { atHour, MINUTE, HOUR } from '../domain/time';
import type { Appointment, BookingKind, ContactAttempt, Person, RiskAnswers, Visit } from '../domain/types';
import type { DayPack, User } from './types';

export const DEMO_LOGIN = { phone: '0803 555 0142', password: 'kidney123' } as const;

export const demoUser: User = {
  id: 'u1',
  name: 'Fatima Abdullahi',
  role: 'Screening worker',
  town: 'Hadejia',
  phone: DEMO_LOGIN.phone,
};

const none: RiskAnswers = {
  highBloodPressure: 'no', diabetes: 'no', familyKidneyDisease: 'no', ownKidneyProblem: 'no', heartDiseaseOrStroke: 'no',
};

export function makeDayPack(now: number): DayPack {
  const year = new Date(now).getFullYear();
  const person = (
    id: string, cardCode: string, name: string, age: number, sex: Person['sex'], ward: string, landmark: string,
    phoneType: Person['phoneType'], phone: string, answers: RiskAnswers = {}, addedDaysAgo = 20,
  ): Person => ({
    id, cardCode, name, birthYear: year - age, sex, ward, landmark, phoneType, phone, answers,
    createdAt: atHour(now, -addedDaysAgo, 10),
  });

  const people: Person[] = [
    person('p-musa', 'HDJ-4811', 'Musa Ibrahim', 61, 'male', 'Kasuwa', 'Beside the grain store', 'own', '0800 555 0111', { ...none, highBloodPressure: 'yes' }, 0),
    person('p-aisha', 'HDJ-4815', 'Aisha Bello', 47, 'female', 'Sabon Gari', 'Opposite the borehole', 'shared', '0800 555 0115', { ...none, diabetes: 'yes' }, 0),
    person('p-garba', 'HDJ-4819', 'Garba Umar', 58, 'male', 'Yankoli', 'Near the motor park', 'own', '0800 555 0119', {}, 0),
    person('p-zainab', 'HDJ-3390', 'Zainab Yusuf', 58, 'female', 'Sabon Gari', 'Behind the primary school', 'shared', '0800 555 0139', { ...none, diabetes: 'yes' }, 7),
    person('p-bala', 'HDJ-3312', 'Bala Adamu', 66, 'male', 'Kasuwa', 'By the tailor shop', 'own', '0800 555 0112', { ...none, highBloodPressure: 'yes' }, 16),
    person('p-binta', 'HDJ-3104', 'Binta Haruna', 55, 'female', 'Kasuwa', 'Near Kasuwa primary school', 'own', '0800 555 0104', { ...none, familyKidneyDisease: 'yes' }, 17),
    person('p-yakubu', 'HDJ-3188', 'Yakubu Audu', 49, 'male', 'Yankoli', 'Next to the clinic pharmacy', 'own', '0800 555 0188', { ...none, highBloodPressure: 'yes' }, 14),
    person('p-sani', 'HDJ-4802', 'Sani Lawal', 63, 'male', 'Sabon Gari', 'Near the central mosque', 'own', '0800 555 0102', { ...none, diabetes: 'yes' }, 0),
    person('p-hauwa-2', 'HDJ-2107', 'Hauwa Sani Musa', 34, 'female', 'Kasuwa', 'Behind the market', 'none', '', none, 60),
    person('p-hawau', 'HDJ-2240', 'Hawa’u Sani', 60, 'female', 'Yankoli', 'Near the water tank', 'own', '0800 555 0177', { ...none, heartDiseaseOrStroke: 'yes' }, 45),
    person('p-maryam', 'HDJ-3365', 'Maryam Isah', 52, 'female', 'Sabon Gari', 'Beside the bakery', 'own', '0800 555 0165', { ...none, diabetes: 'yes' }, 9),
  ];

  const consent = { test: true, contact: true, share: true, at: now - 20 * MINUTE };
  const noDelay = { fever: false, infection: false, period: false };
  const place = CLINIC;

  const past = (id: string, personId: string, daysAgo: number, bp: [number, number], acr?: number): Visit => ({
    id, personId, kind: 'first', place, startedAt: atHour(now, -daysAgo, 10), finishedAt: atHour(now, -daysAgo, 10, 25),
    status: 'finished', consent, danger: 'no', answers: people.find((p) => p.id === personId)?.answers ?? none, delay: noDelay,
    bp: [{ systolic: bp[0], diastolic: bp[1], at: atHour(now, -daysAgo, 10, 12) }],
    urine: acr === undefined ? undefined : { acr, shown: acr, unit: 'mg/mmol', sample: 'first', at: atHour(now, -daysAgo, 10, 15) },
  });

  const visits: Visit[] = [
    {
      id: 'v-musa', personId: 'p-musa', kind: 'first', place, startedAt: now - 12 * MINUTE, status: 'open', consent, danger: 'no',
      answers: people[0].answers, delay: noDelay, cupGivenAt: now - 8 * MINUTE, cupScannedAt: now - 6 * MINUTE,
      restEndsAt: now - MINUTE, urineReadyAt: now - MINUTE / 2, urineExpiresAt: now + 4.5 * MINUTE,
      bp: [{ systolic: 134, diastolic: 84, at: now - MINUTE / 2 }],
    },
    {
      id: 'v-aisha', personId: 'p-aisha', kind: 'first', place, startedAt: now - 9 * MINUTE, status: 'open', consent, danger: 'no',
      answers: people[1].answers, delay: noDelay, cupGivenAt: now - 5 * MINUTE, cupScannedAt: now - 3 * MINUTE,
      restEndsAt: now + 1.5 * MINUTE, urineReadyAt: now + 2.5 * MINUTE, urineExpiresAt: now + 7.5 * MINUTE, bp: [],
    },
    { id: 'v-garba', personId: 'p-garba', kind: 'first', place, startedAt: now - 2 * MINUTE, status: 'open', answers: {}, bp: [] },
    past('v-zainab-1', 'p-zainab', 7, [132, 84], 5.6),
    past('v-bala-1', 'p-bala', 16, [156, 94], 1.4),
    past('v-binta-1', 'p-binta', 17, [128, 80], 12.3),
    past('v-yakubu-1', 'p-yakubu', 18, [151, 97], 2.1),
    past('v-maryam-1', 'p-maryam', 5, [126, 78], 7.9),
    {
      ...past('v-sani-1', 'p-sani', 0, [190, 114]),
      startedAt: now - 3 * HOUR, finishedAt: now - 2.6 * HOUR, danger: 'yes', bp: [], delay: undefined,
    },
  ];

  const appt = (id: string, personId: string, kind: BookingKind, days: number, hour: number, minute = 0, transport = false): Appointment => ({
    id, personId, kind, at: atHour(now, days, hour, minute), place, status: 'booked', barriers: { transport, cost: false, family: false },
  });
  const appointments: Appointment[] = [
    appt('a-zainab', 'p-zainab', 'urine', 0, 9, 30),
    appt('a-bala', 'p-bala', 'bp', 0, 10),
    appt('a-binta', 'p-binta', 'urine', -10, 9, 0, true),
    appt('a-yakubu', 'p-yakubu', 'bp', -4, 10),
    appt('a-maryam', 'p-maryam', 'urine', 2, 9),
  ];

  const call = (id: string, personId: string, appointmentId: string, daysAgo: number, hour: number, minute: number, result: ContactAttempt['result']): ContactAttempt => ({
    id, personId, appointmentId, type: 'call', result, note: '', at: atHour(now, -daysAgo, hour, minute),
  });
  const contacts: ContactAttempt[] = [
    call('c1', 'p-binta', 'a-binta', 9, 9, 5, 'noAnswer'),
    call('c2', 'p-binta', 'a-binta', 6, 10, 30, 'phoneOff'),
    call('c3', 'p-binta', 'a-binta', 4, 16, 10, 'noAnswer'),
    call('c4', 'p-yakubu', 'a-yakubu', 3, 11, 20, 'noAnswer'),
  ];

  return {
    places: [
      { id: 'clinic', kind: 'clinic', name: place, detail: 'Hadejia, 12 people expected this week', assigned: true },
      { id: 'home', kind: 'home', name: 'Home visits', detail: '3 people in 2 wards', assigned: false },
      { id: 'mosque', kind: 'mosque', name: 'Mosque day', detail: 'No visit planned today', assigned: false },
      { id: 'market', kind: 'market', name: 'Market day', detail: 'No visit planned today', assigned: false },
    ],
    emergencyContact: { name: 'Dr. Amina Yusuf', hospital: 'Hadejia General Hospital', phone: '0800 555 0199', onDuty: true },
    supervisor: { name: 'Ibrahim Danladi', phone: '0800 555 0150' },
    supplies: { urineTests: 22, cups: 9, cards: 31 },
    kit: { urineBatch: 'K-2207', urineExpires: new Date(year + 1, 5, 30).getTime(), monitor: 'Monitor 04' },
    people,
    visits,
    appointments,
    contacts,
    emergencies: [
      {
        id: 'e-sani', personId: 'p-sani', visitId: 'v-sani-1', reason: 'dangerSign', startedAt: now - 2.9 * HOUR, calledAt: now - 2.85 * HOUR,
        transport: 'car', accompanied: true, hospitalTold: true, left: true, refused: false, closedAt: now - 2.6 * HOUR, arrival: 'unknown',
      },
    ],
  };
}
