import QR from 'qrcode';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme';

/** Draws the card code as a square code that the scanner can read. */
export function QrCode({ value, size = 200 }: { value: string; size?: number }) {
  const { data, size: n } = QR.create(value, { errorCorrectionLevel: 'M' }).modules;
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (data[y * n + x]) d += `M${x} ${y}h1v1h-1z`;
  return (
    <View accessibilityLabel={`Square code for card ${value}`} style={{ padding: 14, backgroundColor: '#FFFFFF', borderRadius: 24 }}>
      <Svg width={size} height={size} viewBox={`0 0 ${n} ${n}`}>
        <Path d={d} fill={colors.ink} />
      </Svg>
    </View>
  );
}
