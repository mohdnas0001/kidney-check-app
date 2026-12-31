import { useWindowDimensions } from 'react-native';

/** True on a small phone, where a question and its answers must still fit without scrolling. */
export const useShort = () => useWindowDimensions().height < 720;
