import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { phrases, type PhraseId } from '../i18n/phrases';
import { playPhrases, stopVoice, useVoice } from '../services/voice';
import { useApp } from '../store';
import { colors, fonts, radius, ripples, tones } from '../theme';
import { Line } from './Icon';
import { go, Press, Text } from './ui';

/** The heights of the sound wave, from 0 to 1. */
const WAVE = [0.3, 0.55, 0.85, 0.5, 1, 0.7, 0.4, 0.8, 0.55, 0.95, 0.6, 0.35, 0.7, 0.45, 0.25];

function Bar({ index, height, on }: { index: number; height: number; on: boolean }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    if (!on) {
      scale.value = withTiming(1, { duration: 160 });
      return;
    }
    scale.value = withDelay((index % 5) * 80, withRepeat(withTiming(0.35, { duration: 300 }), -1, true));
    return () => cancelAnimation(scale);
  }, [scale, index, on]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: scale.value }] }));
  return <Animated.View style={[styles.bar, { height: 24 * height, backgroundColor: on ? colors.pine : '#9DA7A2' }, style]} />;
}

/** Plays phrases in the language of the person. Says so clearly when a recording does not exist yet. */
export function PlayButton({ ids, title }: { ids: readonly PhraseId[]; title?: string }) {
  const lang = useApp((s) => s.settings.patientLanguage);
  const playing = useVoice((s) => s.playing);
  const missing = useVoice((s) => s.missing);
  const computer = useVoice((s) => s.computer);
  const on = playing !== null && ids.includes(playing);
  const none = missing !== null && ids.includes(missing);

  // Leaving the screen stops the voice.
  useEffect(() => stopVoice, []);

  const words = on ? (computer ? 'Computer voice' : 'Stop') : (title ?? (lang === 'ha' ? 'Play in Hausa' : 'Play in English'));
  return (
    <View style={styles.wrap}>
      <Press accessibilityRole="button" accessibilityLabel={on ? `Stop${computer ? ' the computer voice' : ''}` : words} onPress={() => (on ? stopVoice() : void playPhrases(ids, lang))} ripple={ripples.onLight} round={29} style={[styles.button, on ? styles.on : null]}>
        <View style={styles.round}><Line name={on ? 'stop' : 'play'} size={18} color={colors.white} width={1.8} /></View>
        <Text style={styles.text}>{words}</Text>
        <View style={styles.wave}>{WAVE.map((h, i) => <Bar key={i} index={i} height={h} on={on} />)}</View>
      </Press>
      {none ? (
        <Press accessibilityRole="button" onPress={() => go(`/settings/voice?phrase=${missing}`)} style={styles.missing}>
          <Text variant="small" color={colors.amberInk}>No Hausa recording yet. Read the words aloud, or tap to record.</Text>
        </Press>
      ) : null}
    </View>
  );
}

/** The words for the person: the chosen language large, English under it when that is switched on. */
export function Talk({ id, size = 24, center }: { id: PhraseId; size?: number; center?: boolean }) {
  const { patientLanguage, showEnglish } = useApp((s) => s.settings);
  const p = phrases[id];
  return (
    <View style={styles.talk}>
      <Text accessibilityLanguage={patientLanguage} center={center} style={{ fontFamily: fonts.head, fontSize: size, lineHeight: size * 1.27, letterSpacing: -size * 0.022 }}>{p[patientLanguage]}</Text>
      {patientLanguage === 'ha' && showEnglish ? <Text center={center} style={styles.english} color={colors.soft}>{p.en}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  button: { minHeight: 54, borderRadius: 28, backgroundColor: colors.tile, borderWidth: 1, borderColor: colors.line, paddingLeft: 5, paddingRight: 18, flexDirection: 'row', alignItems: 'center', gap: 12 },
  round: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.pine, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: colors.pineSoft, borderColor: colors.pine },
  text: { flex: 1, minWidth: 0, fontFamily: fonts.semi, fontSize: 15.5, lineHeight: 20 },
  wave: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 26 },
  bar: { width: 2, borderRadius: 1 },
  missing: { minHeight: 44, justifyContent: 'center', backgroundColor: tones.amber.bg, borderRadius: radius.tile, paddingHorizontal: 12, paddingVertical: 8 },
  talk: { gap: 10 },
  english: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
});
