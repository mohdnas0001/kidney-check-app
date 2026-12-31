import { useEffect } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { closeQuestion, useQuestion } from '../services/confirm';
import { useApp } from '../store';
import { colors, shadowStrong } from '../theme';
import { Button, Text } from './ui';

/** The yes or no question asked by `confirm`. It looks the same on every phone and in the browser. */
export function ConfirmDialog() {
  const insets = useSafeAreaInsets();
  const question = useQuestion((s) => s.question);
  const locked = useApp((s) => s.locked);
  const open = question !== null;

  // A question from a screen must not stay open over the lock screen, or the other way round.
  useEffect(() => closeQuestion(), [locked]);

  useEffect(() => {
    if (!open) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      closeQuestion();
      return true;
    });
    return () => back.remove();
  }, [open]);

  if (!question) return null;
  const answer = () => {
    closeQuestion();
    question.onYes();
  };

  return (
    <Animated.View entering={FadeIn.duration(140)} exiting={FadeOut.duration(120)} style={[styles.shade, { paddingBottom: insets.bottom + 16 }]}>
      <Pressable aria-hidden focusable={false} onPress={closeQuestion} style={StyleSheet.absoluteFill} />
      <Animated.View entering={FadeInDown.duration(200)} role="alertdialog" aria-modal aria-label={question.title} style={styles.card}>
        <View style={styles.words}>
          <Text variant="heading">{question.title}</Text>
          <Text color={colors.soft}>{question.message}</Text>
        </View>
        <Button title={question.yes} kind={question.destructive ? 'red' : 'main'} onPress={answer} />
        <Button title="Cancel" kind="light" compact onPress={closeQuestion} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shade: { ...StyleSheet.absoluteFill, zIndex: 60, justifyContent: 'flex-end', padding: 16, backgroundColor: 'rgba(16,20,19,0.5)' },
  card: { gap: 10, padding: 18, borderRadius: 28, backgroundColor: colors.white, alignSelf: 'center', width: '100%', maxWidth: 440, ...shadowStrong },
  words: { gap: 6, paddingBottom: 6 },
});
