import { describe, expect, it } from 'vitest';
import { DEMO_LOGIN } from './demoData';
import { createMockApi } from './mockApi';

const make = (over: Partial<Parameters<typeof createMockApi>[0]> = {}) => createMockApi({ isOffline: () => false, delay: 0, ...over });

describe('mock back end', () => {
  it('signs in with a code', async () => {
    const api = make();
    const sent = await api.signIn('+234 803 555 0142', DEMO_LOGIN.password);
    await expect(api.verifyCode(sent.requestId, '000000')).rejects.toMatchObject({ code: 'wrongCode' });
    const session = await api.verifyCode(sent.requestId, sent.demoCode!);
    expect(session.user.name).toBe('Fatima Abdullahi');
    await expect(api.verifyCode(sent.requestId, sent.demoCode!)).rejects.toMatchObject({ code: 'codeExpired' });
  });

  it('blocks after five wrong passwords and opens again after a reset', async () => {
    const api = make();
    for (let i = 0; i < 5; i++) await expect(api.signIn(DEMO_LOGIN.phone, 'nope')).rejects.toMatchObject({ code: 'wrongLogin' });
    await expect(api.signIn(DEMO_LOGIN.phone, DEMO_LOGIN.password)).rejects.toMatchObject({ code: 'tooManyTries' });
    const reset = await api.requestPasswordReset(DEMO_LOGIN.phone);
    await api.resetPassword(reset.requestId, reset.demoCode!, 'new-password');
    await expect(api.signIn(DEMO_LOGIN.phone, 'new-password')).resolves.toBeTruthy();
  });

  it('refuses an old code', async () => {
    let t = 0;
    const api = make({ now: () => t });
    const sent = await api.signIn(DEMO_LOGIN.phone, DEMO_LOGIN.password);
    t = 6 * 60_000;
    await expect(api.verifyCode(sent.requestId, sent.demoCode!)).rejects.toMatchObject({ code: 'codeExpired' });
  });

  it('fails clearly without internet', async () => {
    await expect(make({ isOffline: () => true }).loadDay('t')).rejects.toMatchObject({ code: 'offline' });
  });
});
