import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Header, Hint, Note, Press, Screen, Text } from '../../../components/ui';
import { Line } from '../../../components/Icon';
import { countdown } from '../../../domain/time';
import { phraseGroups, phraseIds, phrases, type PhraseId } from '../../../i18n/phrases';
import { approvedClips } from '../../../i18n/voiceApproved';
import { computerClips, voiceClips } from '../../../i18n/voiceClips';
import { confirm } from '../../../services/confirm';
import { success, warn } from '../../../services/haptics';
import { keepRecording, removeRecording } from '../../../services/recordings';
import { playPhrases, stopVoice, useVoice } from '../../../services/voice';
import { useApp } from '../../../store';
import { colors, fonts, radius, tones } from '../../../theme';

const MAX_SECONDS = 40;

function Phrase({ id, open, onOpen, recording, onRecord, onStop, seconds }: {
  id: PhraseId; open: boolean; onOpen: () => void; recording: boolean; onRecord: () => void; onStop: () => void; seconds: number;
}) {
  const saved = useApp((s) => s.recordings[id]);
  const playing = useVoice((s) => s.playing === id);
  const { deleteRecording, checkRecording } = useApp.getState();
  const shipped = voiceClips[id] !== undefined;
  const status = saved ? (saved.checked ? { text: 'Checked', tone: 'green' as const } : { text: 'Recorded', tone: 'amber' as const }) : shipped ? (approvedClips.includes(id) ? { text: 'Checked', tone: 'green' as const } : { text: computerClips.includes(id) ? 'Computer voice' : 'Not checked', tone: 'amber' as const }) : { text: 'Missing', tone: 'grey' as const };

  const erase = () =>
    confirm('Delete this recording?', 'You can record it again at any time.', 'Delete', () => {
      if (saved) removeRecording(saved.file);
      deleteRecording(id);
    }, true);

  return (
    <View style={styles.phrase}>
      <Press accessibilityRole="button" aria-expanded={open} onPress={onOpen} style={styles.head}>
        <View style={styles.words}>
          <Text accessibilityLanguage="ha" style={styles.ha}>{phrases[id].ha}</Text>
          <Text variant="small">{phrases[id].en}</Text>
        </View>
        <Chip tone={status.tone}>{status.text}</Chip>
      </Press>
      {open ? (
        <View style={styles.actions}>
          {recording ? (
            <Button title={`Stop, ${countdown(seconds * 1000)}`} icon="stop" kind="red" compact onPress={onStop} style={styles.grow} />
          ) : (
            <Button title={saved ? 'Record again' : 'Record'} icon="mic" kind="main" compact onPress={onRecord} style={styles.grow} />
          )}
          {(saved || shipped) && !recording ? <Button title={playing ? 'Stop' : 'Play'} icon={playing ? 'stop' : 'play'} kind="light" compact onPress={() => (playing ? stopVoice() : void playPhrases([id], 'ha'))} style={styles.grow} /> : null}
          {saved && !recording ? <Press accessibilityRole="button" accessibilityLabel="Delete this recording" onPress={erase} style={styles.bin}><Line name="bin" color={colors.red} /></Press> : null}
          {saved && !recording ? (
            <Button title={saved.checked ? 'Checked by a Hausa speaker' : 'Mark as checked by a Hausa speaker'} icon="check" kind={saved.checked ? 'main' : 'light'} compact onPress={() => checkRecording(id, !saved.checked)} style={styles.full} />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export default function VoiceStudio() {
  const { phrase } = useLocalSearchParams<{ phrase?: PhraseId }>();
  const [open, setOpen] = useState<PhraseId | null>(phrase ?? null);
  const [recording, setRecording] = useState<PhraseId | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const { durationMillis } = useAudioRecorderState(recorder, 500);
  const recordings = useApp((s) => s.recordings);
  const saveRecording = useApp((s) => s.saveRecording);

  const done = phraseIds.filter((id) => recordings[id] || voiceClips[id] !== undefined).length;
  const checked = phraseIds.filter((id) => recordings[id]?.checked || (!recordings[id] && voiceClips[id] !== undefined && approvedClips.includes(id))).length;
  const seconds = recording ? Math.floor(durationMillis / 1000) : 0;

  const start = async (id: PhraseId) => {
    setProblem(null);
    stopVoice();
    try {
      if (!(await requestRecordingPermissionsAsync()).granted) {
        warn();
        setProblem('The microphone is not allowed. Allow it in your phone settings.');
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setRecording(id);
    } catch {
      setProblem('The recording could not start. Close other apps that use the microphone and try again.');
    }
  };

  const stop = async () => {
    if (!recording) return;
    const id = recording;
    setRecording(null);
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (!recorder.uri) throw new Error('No recording');
      const old = useApp.getState().recordings[id];
      saveRecording(id, await keepRecording(id, recorder.uri));
      if (old) removeRecording(old.file);
      success();
    } catch {
      setProblem('The recording was not saved. Try again.');
    }
  };

  // A forgotten recording stops by itself.
  const stopRef = useRef(stop);
  useEffect(() => {
    stopRef.current = stop;
  });
  useEffect(() => {
    if (seconds >= MAX_SECONDS) void stopRef.current();
  }, [seconds]);

  return (
    <Screen>
      <Header title="Hausa voice" back="/settings" />
      <Card pad={14}>
        <View style={styles.progressHead}>
          <Text variant="number">{`${done}/${phraseIds.length}`}</Text>
          <Text variant="small" style={styles.words}>{`phrases recorded, ${checked} checked by a Hausa speaker`}</Text>
        </View>
        <View accessibilityRole="progressbar" aria-valuemin={0} aria-valuemax={phraseIds.length} aria-valuenow={done} style={styles.track}>
          <View style={[styles.fill, { width: `${(done / phraseIds.length) * 100}%` }]} />
        </View>
      </Card>
      <Hint>Find a quiet room. Tap a phrase, record it once, then ask a Hausa-speaking health worker to check it. The recordings play without internet.</Hint>
      {problem ? <Note tone="red">{problem}</Note> : null}
      {phraseGroups.map((group) => (
        <Card key={group} title={group}>
          {phraseIds.filter((id) => phrases[id].group === group).map((id) => (
            <Phrase
              key={id} id={id} open={open === id} onOpen={() => !recording && setOpen(open === id ? null : id)}
              recording={recording === id} seconds={seconds} onRecord={() => void start(id)} onStop={() => void stop()}
            />
          ))}
        </Card>
      ))}
      <Note>The Hausa words are a draft. A Hausa-speaking health worker must correct them before they are used with patients.</Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  phrase: { borderRadius: radius.inner, backgroundColor: colors.inner },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 13 },
  words: { flex: 1, minWidth: 0, gap: 3 },
  ha: { fontFamily: fonts.semi, fontSize: 15.5, lineHeight: 21 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingHorizontal: 11, paddingBottom: 12 },
  grow: { flexGrow: 1 },
  full: { flexBasis: '100%' },
  bin: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: tones.red.bg },
  progressHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  track: { height: 4, borderRadius: 2, backgroundColor: colors.track, overflow: 'hidden', marginTop: 10 },
  fill: { height: 4, borderRadius: 2, backgroundColor: colors.ink },
});
