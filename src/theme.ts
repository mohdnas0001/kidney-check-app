import type { TextStyle, ViewStyle } from 'react-native';

/**
 * The look of the app. It is almost without colour on purpose, so that colour always means something:
 * black is what you can do, green is good, amber needs another look, red is danger.
 * `theme.test.ts` checks that every pair of words and background is easy to read.
 */
export const colors = {
  ink: '#101413',
  soft: '#515A56',
  /** The page. */
  bg: '#F5F6F5',
  /** The quiet frame around a group of white cells. */
  card: '#E9ECEA',
  inner: '#FFFFFF',
  white: '#FFFFFF',
  tile: '#F1F3F2',
  line: '#DADFDC',
  /** The edge of anything to fill in or switch. Dark enough to be seen outdoors. */
  field: '#7E8883',
  track: '#DDE2DF',
  /** Arrows and marks that only support the words beside them. */
  faint: '#6F7974',
  /** What you can press, and what you have picked. */
  act: '#101413',
  onAct: '#FFFFFF',
  /** The one colour of the brand: the logo, the voice, the timers and the scan button. */
  pine: '#1D5A49',
  pineSoft: '#DCE8E3',
  /** The same colour on black. */
  mint: '#A8D5C5',
  red: '#B4281F',
  redDeep: '#8F1C15',
  onRed: '#FFFFFF',
  amberInk: '#744100',
  disabled: '#DDE2DF',
  disabledInk: '#5A635F',
} as const;

export type Tone = 'red' | 'amber' | 'green' | 'grey' | 'main';

export const tones: Record<Tone, { bg: string; fg: string; solid: string }> = {
  red: { bg: '#F8E4E1', fg: '#8F1C15', solid: '#C0362C' },
  amber: { bg: '#F6E9CF', fg: '#6E3E00', solid: '#C77F12' },
  green: { bg: '#DCE9E3', fg: '#17493B', solid: '#2C7A61' },
  grey: { bg: '#E4E8E6', fg: '#414A46', solid: '#6F7974' },
  main: { bg: colors.act, fg: colors.onAct, solid: colors.act },
};

/** The answer of a visit is one of these. */
export type Report = 'green' | 'amber' | 'red';

export const fonts = {
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semi: 'Inter_600SemiBold',
  /** Large words and numbers. */
  head: 'Onest_500Medium',
  headBold: 'Onest_600SemiBold',
} as const;

/** Only for things that float over the page. */
export const shadow: ViewStyle = {
  boxShadow: '0px 1px 2px rgba(16,20,19,0.05)',
};

export const shadowStrong: ViewStyle = {
  boxShadow: '0px 1px 2px rgba(16,20,19,0.06), 0px 12px 32px rgba(16,20,19,0.14)',
};

/** The mark that a finger leaves for a moment. */
export const ripples = { onLight: 'rgba(16,20,19,0.09)', onDark: 'rgba(255,255,255,0.22)' } as const;

export const tabular: TextStyle = { fontVariant: ['tabular-nums'] };

export const space = { page: 16, gap: 12 } as const;
export const radius = { card: 24, inner: 18, tile: 14, field: 14 } as const;
