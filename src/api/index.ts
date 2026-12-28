import { createMockApi } from './mockApi';
import type { Api } from './types';

let offline = false;
/** Set by the store, from the real connection and the "pretend there is no internet" switch. */
export const setApiOffline = (value: boolean) => {
  offline = value;
};
export const isApiOffline = () => offline;

/** Swap this line for the real server when it is ready. Nothing else in the app has to change. */
export const api: Api = createMockApi({ isOffline: () => offline });

export * from './types';
