import type { TextStyle, ViewStyle } from 'react-native';

/** Colours, shapes and type of the app: sky and mint behind white glass, and fresh green for the thing to do next. */
export const colors = {
  ink: '#141D19',
  soft: '#53605A',
  /** The page, from the sky at the top to the plain bottom. */
  bgTop: '#DDEFF7',
  bgMint: '#E9F5EF',
  bg: '#F3F7F5',
  bgBottom: '#EEF2F0',
  /** The see-through frame around a group of white cells. */
  card: 'rgba(255,255,255,0.46)',
  inner: '#FFFFFF',
  white: '#FFFFFF',
  tile: '#F1F7F8',
  line: '#EBF0ED',
  field: '#CFDCD4',
  track: '#E7EEEB',
  faint: '#87938D',
  /** Fresh green. Words on it are always `onLeaf`, because white is too weak in the sun. */
  leaf: '#8ED27A',
  onLeaf: '#10331A',
  /** The same green for lines, icons and words on white. */
  leafDark: '#2F8033',
  leafSoft: '#E3F5DC',
  leafInk: '#1B5524',
  red: '#C4332B',
  redDeep: '#A52A24',
  amberInk: '#8A4B00',
  disabled: '#DFE7E3',
  disabledInk: '#56625C',
} as const;

export type Tone = 'red' | 'amber' | 'green' | 'grey' | 'main';

export const tones: Record<Tone, { bg: string; fg: string; solid: string }> = {
  red: { bg: '#FDE4E1', fg: '#A12720', solid: '#DD4A40' },
  amber: { bg: '#FEEED0', fg: '#814600', solid: '#F0A42B' },
  green: { bg: '#DDF3D6', fg: '#1E6329', solid: '#5DB14B' },
  grey: { bg: '#E9F0ED', fg: '#46524C', solid: '#8D9A94' },
  main: { bg: '#A0DB8E', fg: '#10331A', solid: '#8ED27A' },
};

export const gradients = {
  leaf: ['#A9DF98', '#80C96A'],
  red: ['#DA4A40', '#B52B24'],
  white: ['#FFFFFF', '#F5F9F7'],
  /** The full red page of an emergency. */
  emergency: ['#CC3E35', '#A62923', '#7F1B16'],
} as const;

/** Light panels that carry the answer of a visit. */
export const reports = {
  green: ['#F0FAEC', '#CDEBC2'],
  amber: ['#FFF8E8', '#FBDFA9'],
  red: ['#FFF1EF', '#F8C9C3'],
} as const;
export type Report = keyof typeof reports;

export const fonts = {
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semi: 'Inter_600SemiBold',
  head: 'Onest_600SemiBold',
  headBold: 'Onest_700Bold',
} as const;

export const shadow: ViewStyle = {
  boxShadow: '0px 1px 2px rgba(32,64,52,0.05), 0px 6px 18px rgba(32,64,52,0.06)',
};

export const shadowStrong: ViewStyle = {
  boxShadow: '0px 2px 5px rgba(32,64,52,0.07), 0px 14px 32px rgba(32,64,52,0.14)',
};

/** The soft light around the button that matters most. */
export const glow = {
  leaf: { boxShadow: '0px 0px 0px 4px rgba(142,210,122,0.24), 0px 10px 24px rgba(108,186,88,0.36)' },
  red: { boxShadow: '0px 0px 0px 4px rgba(221,74,64,0.14), 0px 10px 24px rgba(181,43,36,0.28)' },
} satisfies Record<string, ViewStyle>;

export const tabular: TextStyle = { fontVariant: ['tabular-nums'] };

export const space = { page: 16, gap: 14 } as const;
export const radius = { card: 30, inner: 23, tile: 16, field: 20 } as const;
