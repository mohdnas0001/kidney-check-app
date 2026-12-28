import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { phrases, type PhraseId } from '../i18n/phrases';
import { playPhrases, stopVoice, useVoice } from '../services/voice';
import { useApp } from '../store';
import { colors, fonts } from '../theme';
import { Line } from './Icon';
import { go, Press, Text } from './ui';

const BARS = [0, 1, 2, 3, 4];

function Bar({ index }: { index: number }) {
  const h = useSharedValue(0.3);
  useEffect(() => {
    h.value = withDelay(index * 90, withRepeat(withTiming(1, { duration: 320 }), -1, true));
    return () => cancelAnimation(h);
  }, [h, index]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: h.value }] }));
  return <Animated.View style={[styles.bar, style]} />;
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
      <Press accessibilityRole="button" accessibilityLabel={label} onPress={() => (on ? stopVoice() : void playPhrases(ids, lang))} style={[styles.button, on ? styles.on : null]}>
        <Line name={on ? 'stop' : 'play'} size={18} color={on ? '#FFFFFF' : colors.sageInk} />
        <Text style={styles.text} color={on ? '#FFFFFF' : colors.sageInk}>{label}</Text>
        {on ? <View style={styles.wave}>{BARS.map((i) => <Bar key={i} index={i} />)}</View> : null}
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
export function Talk({ id, size = 24 }: { id: PhraseId; size?: number }) {
  const { patientLanguage, showEnglish } = useApp((s) => s.settings);
  const p = phrases[id];
  return (
    <View style={styles.talk}>
      <Text accessibilityLanguage={patientLanguage} style={{ fontFamily: fonts.semi, fontSize: size, lineHeight: size * 1.3, letterSpacing: -0.2 }}>{p[patientLanguage]}</Text>
      {patientLanguage === 'ha' && showEnglish ? <Text style={styles.english} color={colors.soft}>{p.en}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'flex-start', gap: 8 },
  button: { minHeight: 46, borderRadius: 23, backgroundColor: colors.sageSoft, paddingLeft: 14, paddingRight: 18, flexDirection: 'row', alignItems: 'center', gap: 8 },
  on: { backgroundColor: colors.sageDark },
  text: { fontFamily: fonts.semi, fontSize: 14, lineHeight: 18 },
  wave: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 18, marginLeft: 2 },
  bar: { width: 3, height: 18, borderRadius: 2, backgroundColor: '#FFFFFF' },
  missing: { backgroundColor: '#FDEACC', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
  talk: { gap: 10 },
  english: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
});
