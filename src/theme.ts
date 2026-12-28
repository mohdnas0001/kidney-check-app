import type { TextStyle, ViewStyle } from 'react-native';

/** Colours, shapes and type taken from the mobile design canvas. */
export const colors = {
  ink: '#2B2E2D',
  soft: '#59605D',
  bg: '#E4E7E5',
  bgTop: '#EEF1EF',
  bgBottom: '#DADFDC',
  card: '#F1F3F2',
  inner: '#FBFCFB',
  white: '#FFFFFF',
  line: '#ECEFED',
  field: '#CBD3CF',
  track: '#E6EAE8',
  sage: '#4F7563',
  sageDark: '#3F6A55',
  sageSoft: '#DCE7E1',
  sageInk: '#2C4B3A',
  red: '#B8322B',
  redDeep: '#A52A24',
  amberInk: '#8A4B00',
  disabled: '#D3DAD6',
  disabledInk: '#4A514E',
} as const;

export type Tone = 'red' | 'amber' | 'green' | 'grey' | 'dark';

export const tones: Record<Tone, { bg: string; fg: string }> = {
  red: { bg: '#FBDFDC', fg: '#A92A24' },
  amber: { bg: '#FDEACC', fg: '#8A4B00' },
  green: { bg: '#DAF0E2', fg: '#1E6540' },
  grey: { bg: '#E6EAE8', fg: '#4A514E' },
  dark: { bg: '#2B2E2D', fg: '#FFFFFF' },
};

export const fonts = {
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semi: 'Inter_600SemiBold',
  head: 'Onest_600SemiBold',
  headBold: 'Onest_700Bold',
} as const;

export const shadow: ViewStyle = {
  boxShadow: '0px 1px 2px rgba(43,46,45,0.05), 0px 6px 16px rgba(43,46,45,0.07)',
};

export const shadowStrong: ViewStyle = {
  boxShadow: '0px 2px 6px rgba(43,46,45,0.08), 0px 14px 34px rgba(43,46,45,0.16)',
};

export const tabular: TextStyle = { fontVariant: ['tabular-nums'] };

export const space = { page: 16, gap: 12 } as const;
export const radius = { card: 28, inner: 21, tile: 16, field: 16 } as const;
