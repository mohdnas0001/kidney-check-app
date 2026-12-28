import { create } from 'zustand';

export interface Question {
  title: string;
  message: string;
  yes: string;
  onYes: () => void;
  /** Turns the yes button red, for something that cannot be undone. */
  destructive: boolean;
}

export const useQuestion = create<{ question: Question | null }>(() => ({ question: null }));

/** Asks a yes or no question. `ConfirmDialog` shows it on top of every screen. */
export function confirm(title: string, message: string, yes: string, onYes: () => void, destructive = false): void {
  useQuestion.setState({ question: { title, message, yes, onYes, destructive } });
}

export const closeQuestion = () => useQuestion.setState({ question: null });
