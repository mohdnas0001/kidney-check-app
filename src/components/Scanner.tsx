import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { success } from '../services/haptics';
import { Icon } from './Icon';
import { Button, Text } from './ui';

const HEIGHT = 320;
const FRAME = 220;

/** Reads the square code on a card or a cup. `onCode` runs once for each new code. */
export function Scanner({ onCode, hint }: { onCode: (code: string) => void; hint: string }) {
  const [permission, ask] = useCameraPermissions();
  const last = useRef<{ code: string; at: number } | null>(null);
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(withTiming(1, { duration: 1900, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [y]);
  const beam = useAnimatedStyle(() => ({ transform: [{ translateY: 14 + y.value * (FRAME - 34) }] }));

  const read = (code: string) => {
    const now = Date.now();
    if (last.current?.code === code && now - last.current.at < 3000) return;
    last.current = { code, at: now };
    success();
    onCode(code);
  };

  const live = permission?.granted && Platform.OS !== 'web';
  return (
    <View style={styles.box}>
      <LinearGradient colors={['#3E8E4A', '#12391F']} style={StyleSheet.absoluteFill} />
      {live ? <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={({ data }) => read(data)} /> : null}
      <View style={styles.frame}>
        <Svg width={FRAME} height={FRAME} viewBox="0 0 230 230" style={StyleSheet.absoluteFill}>
          <Path d="M5 50V25A20 20 0 0 1 25 5h25M180 5h25a20 20 0 0 1 20 20v25M225 180v25a20 20 0 0 1-20 20h-25M50 225H25a20 20 0 0 1-20-20v-25" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" fill="none" />
        </Svg>
        {live ? null : <Icon name="card" size={84} />}
        <Animated.View style={[styles.beam, beam]}>
          <LinearGradient colors={['rgba(183,240,160,0)', 'rgba(183,240,160,0.95)', 'rgba(183,240,160,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.beamFill} />
        </Animated.View>
      </View>
      <View style={styles.bottom}>
        {permission && !permission.granted && Platform.OS !== 'web' ? (
          <Button title={permission.canAskAgain ? 'Allow the camera' : 'Allow the camera in phone settings'} kind="light" compact disabled={!permission.canAskAgain} onPress={() => void ask()} />
        ) : (
          <Text style={styles.hint} color="#FFFFFF" center>{Platform.OS === 'web' ? 'The camera works on a phone. Use a demo card here.' : hint}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: HEIGHT, borderRadius: 32, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#FFFFFF' },
  frame: { width: FRAME, height: FRAME, marginBottom: 34, alignItems: 'center', justifyContent: 'center' },
  beam: { position: 'absolute', top: 0, left: 14, right: 14, height: 4 },
  beamFill: { flex: 1, borderRadius: 2 },
  bottom: { position: 'absolute', left: 16, right: 16, bottom: 12, alignItems: 'center' },
  hint: { fontSize: 14, lineHeight: 19 },
});
