import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';

/** The page behind every screen: one plain colour. Red is only for an emergency. */
export const Backdrop = ({ tone = 'light' }: { tone?: 'light' | 'emergency' }) => (
  <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: tone === 'emergency' ? colors.redDeep : colors.bg }]} />
);
