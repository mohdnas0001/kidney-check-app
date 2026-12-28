/** A pretend server that lives inside the app. It waits a little, checks input and can go offline. */
import { MINUTE } from '../domain/time';
import { DEMO_LOGIN, demoUser, makeDayPack } from './demoData';
import { ApiError, type Api, type CodeRequest } from './types';

const CODE_LIFE = 5 * MINUTE;
const MAX_TRIES = 5;

const digits = (s: string) => s.replace(/\D/g, '').replace(/^234/, '0');
const hide = (phone: string) => `${digits(phone).slice(0, 4)} ••• ${digits(phone).slice(-3)}`;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

interface PendingCode {
  code: string;
  phone: string;
  expiresAt: number;
  tries: number;
}

export interface MockOptions {
  isOffline: () => boolean;
  delay?: number;
  now?: () => number;
  random?: () => number;
}

export function createMockApi({ isOffline, delay = 550, now = Date.now, random = Math.random }: MockOptions): Api {
  let password: string = DEMO_LOGIN.password;
  let wrongLogins = 0;
  let counter = 0;
  const codes = new Map<string, PendingCode>();

  async function call<T>(work: () => T): Promise<T> {
    await wait(delay);
    if (isOffline()) throw new ApiError('offline', 'There is no internet. Try again when you are connected.');
    return work();
  }

  function sendCode(phone: string): CodeRequest {
    const requestId = `code-${++counter}`;
    const code = String(Math.floor(100000 + random() * 900000));
    const expiresAt = now() + CODE_LIFE;
    codes.set(requestId, { code, phone, expiresAt, tries: 0 });
    return { requestId, sentTo: hide(phone), expiresAt, demoCode: code };
  }

  function spendCode(requestId: string, code: string): PendingCode {
    const pending = codes.get(requestId);
    if (!pending || now() > pending.expiresAt) throw new ApiError('codeExpired', 'This code is too old. Ask for a new one.');
    if (pending.code !== code) {
      pending.tries += 1;
      if (pending.tries >= MAX_TRIES) {
        codes.delete(requestId);
        throw new ApiError('codeExpired', 'Too many wrong codes. Ask for a new one.');
      }
      throw new ApiError('wrongCode', 'That code is not right. Check the message and try again.');
    }
    codes.delete(requestId);
    return pending;
  }

  const checkToken = (token: string) => {
    if (!token) throw new ApiError('signedOut', 'Please sign in again.');
  };

  return {
    signIn: (phone, given) =>
      call(() => {
        if (wrongLogins >= MAX_TRIES) throw new ApiError('tooManyTries', 'Too many wrong tries. Reset your password or call your supervisor.');
        if (digits(phone) !== digits(DEMO_LOGIN.phone) || given !== password) {
          wrongLogins += 1;
          throw new ApiError('wrongLogin', 'The phone number or password is not right.');
        }
        wrongLogins = 0;
        return sendCode(phone);
      }),
    resendCode: (requestId) =>
      call(() => {
        const old = codes.get(requestId);
        codes.delete(requestId);
        return sendCode(old?.phone ?? DEMO_LOGIN.phone);
      }),
    verifyCode: (requestId, code) =>
      call(() => {
        spendCode(requestId, code);
        return { user: demoUser, token: `demo-${now()}` };
      }),
    // A real server must answer the same way for every number, so nobody can find out who has an account.
    requestPasswordReset: (phone) => call(() => sendCode(phone)),
    resetPassword: (requestId, code, next) =>
      call(() => {
        if (next.length < 8) throw new ApiError('weakPassword', 'Use at least 8 characters.');
        const pending = spendCode(requestId, code);
        if (digits(pending.phone) === digits(DEMO_LOGIN.phone)) {
          password = next;
          wrongLogins = 0;
        }
      }),
    requestAccount: () => call(() => undefined),
    signOut: () => call(() => undefined),
    loadDay: (token) =>
      call(() => {
        checkToken(token);
        return makeDayPack(now());
      }),
    freePlaces: (kind, days) =>
      call(() => days.map((day) => ({ day, left: kind === 'urine' ? 6 - (new Date(day).getDate() % 4) : (new Date(day).getDate() * 3) % 5 }))),
    sync: (token, records) =>
      call(() => {
        checkToken(token);
        return records.map((r) => r.outboxId);
      }),
    reportLostPhone: () => call(() => undefined),
  };
}
