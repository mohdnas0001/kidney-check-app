/**
 * Hausa recordings that ship inside the app.
 * Written by `npm run voice`. Do not edit by hand.
 * A Hausa speaker must approve each recording before the app is used with real people. See voiceApproved.ts.
 */
import type { PhraseId } from './phrases';

export const voiceClips: Partial<Record<PhraseId, number>> = {};

/** These were made by a computer voice. The app says so when it plays them. */
export const computerClips: readonly PhraseId[] = [];
