import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const off = Platform.OS === 'web';
const quiet = () => undefined;

export const tap = () => void (off || Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(quiet));
export const success = () => void (off || Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(quiet));
export const warn = () => void (off || Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(quiet));
export const urgent = () => void (off || Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(quiet));
