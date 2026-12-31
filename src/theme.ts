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
  tile: '#E9EDEB',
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
  grey: { bg: '#DDE3E0', fg: '#414A46', solid: '#6F7974' },
  main: { bg: colors.act, fg: colors.onAct, solid: colors.act },
};

/** The answer of a visit is one of these. */
export type Report = 'green' | 'amber' | 'red';

/** One typeface in the whole app. Its capitals sit exactly in the middle of a line, so words and icons share one centre. */
export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semi: 'Inter_600SemiBold',
} as const;
export type Weight = keyof typeof fonts;

/**
 * Every text in the app is one of these. There are eight sizes: 12, 14, 16, 18, 20, 24, 32 and 48.
 * `type.test.ts` fails when a screen makes up its own size.
 */
export const type = {
  /** A measured number, for example a blood pressure. */
  reading: { fontFamily: fonts.medium, fontSize: 48, lineHeight: 56, letterSpacing: -1.9 },
  /** The first words on a main screen, and counted numbers. */
  display: { fontFamily: fonts.medium, fontSize: 32, lineHeight: 40, letterSpacing: -0.7 },
  /** The answer of a screen, a question, a name. */
  title: { fontFamily: fonts.medium, fontSize: 24, lineHeight: 32, letterSpacing: -0.45 },
  /** Words to say to the person. */
  talk: { fontFamily: fonts.medium, fontSize: 20, lineHeight: 28, letterSpacing: -0.3 },
  /** The name of a screen or a card. */
  heading: { fontFamily: fonts.semi, fontSize: 18, lineHeight: 24, letterSpacing: -0.35 },
  /** The first line of a row, and buttons. */
  strong: { fontFamily: fonts.semi, fontSize: 16, lineHeight: 22, letterSpacing: -0.2 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, letterSpacing: -0.1 },
  /** Short words in chips, fields and notes. */
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, letterSpacing: -0.05 },
  /** The second line of a row. */
  small: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, letterSpacing: -0.05 },
  tiny: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16, letterSpacing: 0 },
} as const satisfies Record<string, TextStyle>;
export type Variant = keyof typeof type;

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

/** Words and icons start `card + inset` from the edge of every card, so they form one line down the page. */
export const space = { page: 16, gap: 12, card: 6, inset: 12 } as const;
export const radius = { card: 24, inner: 18, tile: 14, field: 14 } as const;
