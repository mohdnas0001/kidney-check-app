import type { TextStyle, ViewStyle } from 'react-native';

/**
 * The look of the app. Light blue is the one colour of the app. It marks where to go next and is always flat, with dark words on it.
 * Navy is what you can press and what you have picked. Green, amber and red only ever say how a result is.
 * `theme.test.ts` checks that every pair of words and background is easy to read.
 */
export const colors = {
  ink: '#081A2E',
  soft: '#45586C',
  /** The page. */
  bg: '#FFFFFF',
  /** The quiet frame around a group of white cells. */
  card: '#EAF3FC',
  inner: '#FFFFFF',
  white: '#FFFFFF',
  tile: '#E6F1FC',
  line: '#D3E1EE',
  /** The edge of anything to fill in or switch. Dark enough to be seen outdoors. */
  field: '#708498',
  track: '#D3E0EC',
  /** Arrows and marks that only support the words beside them. */
  faint: '#5F748A',
  /** Lines and marks that are switched off. */
  mute: '#B4C6D8',
  /** What you can press, and what you have picked. */
  act: '#081A2E',
  onAct: '#FFFFFF',
  /** The colour of the app: the next person, the scan button, the voice and the logo. Words on it are `ink`. */
  sky: '#7AC2FF',
  /** The second line on light blue. */
  skyInk: '#12324F',
  skySoft: '#D6EBFF',
  /** The same colour for lines and small marks on white. */
  blue: '#0B5FA5',
  red: '#B4281F',
  redDeep: '#8F1C15',
  onRed: '#FFFFFF',
  /** The second line on red. */
  onRedSoft: '#FBE4E1',
  amberInk: '#744100',
  disabled: '#DCE6F0',
  disabledInk: '#54677B',
} as const;

/** A colour of the page that fades to nothing. */
export const fade = (hex: string, a: number) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')},${a})`;

export type Tone = 'red' | 'amber' | 'green' | 'grey' | 'main';

export const tones: Record<Tone, { bg: string; fg: string; solid: string }> = {
  red: { bg: '#F8E4E1', fg: '#8F1C15', solid: '#C0362C' },
  amber: { bg: '#F6E9CF', fg: '#6E3E00', solid: '#C77F12' },
  green: { bg: '#DCE9E3', fg: '#17493B', solid: '#2C7A61' },
  grey: { bg: '#D9E9F8', fg: '#2C4258', solid: '#5F748A' },
  main: { bg: colors.act, fg: colors.onAct, solid: colors.act },
};

/** The answer of a visit is one of these. */
export type Report = 'green' | 'amber' | 'red';

/**
 * Two typefaces, and each has one job. Unbounded is for titles, names and numbers to remember. Google Sans Flex is for everything to read.
 * Both have the Hausa letters ɓ ɗ ƙ ƴ, which most modern typefaces do not, and capitals in the middle of the line, so words and icons share one centre.
 */
export const fonts = {
  regular: 'GoogleSansFlex_400Regular',
  medium: 'GoogleSansFlex_500Medium',
  semi: 'GoogleSansFlex_600SemiBold',
  display: 'Unbounded_400Regular',
} as const;
export type Weight = keyof typeof fonts;

/**
 * Every text in the app is one of these. There are seven sizes: 12, 14, 16, 20, 24, 28 and 44.
 * `type.test.ts` fails when a screen makes up its own size.
 */
export const type = {
  /** A measured number, for example a blood pressure. */
  reading: { fontFamily: fonts.display, fontSize: 44, lineHeight: 56, letterSpacing: -2.2 },
  /** The first words on a main screen, and counted numbers. */
  display: { fontFamily: fonts.display, fontSize: 28, lineHeight: 38, letterSpacing: -1.1 },
  /** The answer of a screen, a question, a name. */
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 32, letterSpacing: -0.9 },
  /** Words to say to the person. */
  talk: { fontFamily: fonts.medium, fontSize: 20, lineHeight: 28, letterSpacing: -0.2 },
  /** The name of a screen or a card. */
  heading: { fontFamily: fonts.display, fontSize: 16, lineHeight: 24, letterSpacing: -0.5 },
  /** The first line of a row, and buttons. */
  strong: { fontFamily: fonts.semi, fontSize: 16, lineHeight: 22, letterSpacing: -0.1 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  /** Short words in chips, fields and notes. */
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  /** The second line of a row. */
  small: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  tiny: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16, letterSpacing: 0 },
} as const satisfies Record<string, TextStyle>;
export type Variant = keyof typeof type;

/** Only for things that float over the page. */
export const shadow: ViewStyle = {
  boxShadow: '0px 1px 2px rgba(8,26,46,0.05)',
};

export const shadowStrong: ViewStyle = {
  boxShadow: '0px 1px 2px rgba(8,26,46,0.06), 0px 12px 32px rgba(8,26,46,0.14)',
};

/** The mark that a finger leaves for a moment. */
export const ripples = { onLight: 'rgba(8,26,46,0.09)', onDark: 'rgba(255,255,255,0.22)' } as const;

export const tabular: TextStyle = { fontVariant: ['tabular-nums'] };

/** Words and icons start `card + inset` from the edge of every card, so they form one line down the page. */
export const space = { page: 16, gap: 12, card: 6, inset: 12 } as const;
export const radius = { card: 24, inner: 18, tile: 14, field: 14 } as const;
