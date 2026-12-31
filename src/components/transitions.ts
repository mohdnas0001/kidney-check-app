import { Platform } from 'react-native';

/** New screens glide in from the right on both kinds of phone. */
export const GLIDE = { animation: Platform.OS === 'android' ? 'ios_from_right' : 'default' } as const;
