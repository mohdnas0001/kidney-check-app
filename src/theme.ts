import type { TextStyle, ViewStyle } from 'react-native';

/** Colours, shapes and type of the app. Soft grey and sage, with dark ink so it stays readable in sunlight. */
export const colors = {
  ink: '#17211C',
  soft: '#54605A',
  bg: '#E9EEEB',
  bgTop: '#F4F7F5',
  bgBottom: '#DFE6E2',
  card: '#F3F6F4',
  inner: '#FFFFFF',
  white: '#FFFFFF',
  line: '#EBF0ED',
  field: '#C6D0CB',
  track: '#E6ECE9',
  faint: '#87938D',
  sage: '#4B8068',
  sageDark: '#2C6A50',
  sageSoft: '#DDECE4',
  sageInk: '#1D4A37',
  /** Small words on the dark green panels. */
  onDeep: '#D3E8DD',
  red: '#BC2F28',
  redDeep: '#A52A24',
  amberInk: '#8A4B00',
  disabled: '#D3DBD7',
  disabledInk: '#4A544F',
} as const;

export type Tone = 'red' | 'amber' | 'green' | 'grey' | 'dark';

export const tones: Record<Tone, { bg: string; fg: string; solid: string }> = {
  red: { bg: '#FCE1DE', fg: '#A12720', solid: '#D8453C' },
  amber: { bg: '#FDEBCB', fg: '#814600', solid: '#EFA126' },
  green: { bg: '#D9F1E3', fg: '#17603A', solid: '#3FA36C' },
  grey: { bg: '#E6ECE9', fg: '#46524C', solid: '#A5B2AB' },
  dark: { bg: '#17211C', fg: '#FFFFFF', solid: '#17211C' },
};

/** Dark panels that hold the one thing that matters most on a screen. */
export const deep = {
  sage: ['#357A5E', '#21543D', '#133226'],
  red: ['#C63A32', '#A42822', '#7B1914'],
  amber: ['#9E600E', '#7C490B', '#553105'],
} as const;
export type Deep = keyof typeof deep;

export const fonts = {
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semi: 'Inter_600SemiBold',
  head: 'Onest_600SemiBold',
  headBold: 'Onest_700Bold',
} as const;

export const shadow: ViewStyle = {
  boxShadow: '0px 1px 2px rgba(23,33,28,0.05), 0px 8px 20px rgba(23,33,28,0.06)',
};

export const shadowStrong: ViewStyle = {
  boxShadow: '0px 2px 6px rgba(23,33,28,0.08), 0px 16px 36px rgba(23,33,28,0.16)',
};

export const shadowDeep: ViewStyle = {
  boxShadow: '0px 3px 8px rgba(20,53,39,0.16), 0px 18px 34px rgba(20,53,39,0.24)',
};

export const tabular: TextStyle = { fontVariant: ['tabular-nums'] };

export const space = { page: 16, gap: 14 } as const;
export const radius = { card: 28, inner: 22, tile: 16, field: 16 } as const;
