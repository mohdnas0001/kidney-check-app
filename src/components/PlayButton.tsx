import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { phrases, type PhraseId } from '../i18n/phrases';
import { playPhrases, stopVoice, useVoice } from '../services/voice';
import { useApp } from '../store';
import { colors, fonts, gradients, shadow } from '../theme';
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
  return <Animated.View style={[styles.bar, { height: 24 * height, backgroundColor: on ? colors.leafDark : '#A9D79C' }, style]} />;
}

/** Plays phrases in the language of the person. Says so clearly when a recording does not exist yet. */
export function PlayButton({ ids, title }: { ids: readonly PhraseId[]; title?: string }) {
  const lang = useApp((s) => s.settings.patientLanguage);
  const playing = useVoice((s) => s.playing);
  const missing = useVoice((s) => s.missing);
  const on = playing !== null && ids.includes(playing);
  const none = missing !== null && ids.includes(missing);

  // Leaving the screen stops the voice.
  useEffect(() => stopVoice, []);

  const label = on ? 'Stop' : (title ?? (lang === 'ha' ? 'Play in Hausa' : 'Play in English'));
  return (
    <View style={styles.wrap}>
      <Press accessibilityRole="button" accessibilityLabel={label} onPress={() => (on ? stopVoice() : void playPhrases(ids, lang))} ripple="rgba(142,210,122,0.35)" round={29} style={[styles.button, on ? styles.on : null]}>
        <LinearGradient colors={gradients.leaf} style={styles.round}><Line name={on ? 'stop' : 'play'} size={18} color={colors.onLeaf} width={2.4} /></LinearGradient>
        <Text style={styles.text} color={colors.leafInk}>{label}</Text>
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
      <Text accessibilityLanguage={patientLanguage} center={center} style={{ fontFamily: fonts.head, fontSize: size, lineHeight: size * 1.28, letterSpacing: -0.3 }}>{p[patientLanguage]}</Text>
      {patientLanguage === 'ha' && showEnglish ? <Text center={center} style={styles.english} color={colors.soft}>{p.en}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  button: { minHeight: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: 1.5, borderColor: '#D3EDC9', paddingLeft: 6, paddingRight: 20, flexDirection: 'row', alignItems: 'center', gap: 12, ...shadow },
  round: { width: 43, height: 43, borderRadius: 22, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: colors.leafSoft, borderColor: colors.leaf },
  text: { flex: 1, minWidth: 0, fontFamily: fonts.semi, fontSize: 15.5, lineHeight: 20 },
  wave: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 26 },
  bar: { width: 3, borderRadius: 2 },
  missing: { backgroundColor: '#FDEACC', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
  talk: { gap: 10 },
  english: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
});
