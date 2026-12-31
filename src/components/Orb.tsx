import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { shadowStrong } from '../theme';
import { Line, type LineName } from './Icon';

/** The glowing green ball behind the scan button and the finished mark. */
export function Orb({ size, icon, iconSize }: { size: number; icon: LineName; iconSize: number }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <View style={[styles.orb, { width: size, height: size, borderRadius: size / 2 }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`${id}-ball`} cx="34%" cy="26%" r="80%">
            <Stop offset="0" stopColor="#CDF2BE" />
            <Stop offset="0.45" stopColor="#55A846" />
            <Stop offset="1" stopColor="#22692B" />
          </RadialGradient>
          <RadialGradient id={`${id}-light`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.7" />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={50} cy={50} r={49} fill={`url(#${id}-ball)`} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={1.5} />
        <Circle cx={36} cy={26} r={26} fill={`url(#${id}-light)`} />
      </Svg>
      <View style={styles.icon}><Line name={icon} size={iconSize} color="#FFFFFF" width={2.2} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  orb: { alignItems: 'center', justifyContent: 'center', ...shadowStrong },
  icon: { zIndex: 1 },
});
