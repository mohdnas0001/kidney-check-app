/**
 * Reads a phrase aloud. For Hausa the order is:
 *   1. a recording made on this phone in the voice studio,
 *   2. a recording that ships with the app,
 *   3. a Hausa voice installed on the phone, if there is one.
 * If none exists the screen says so, and the health worker reads the text aloud.
 * Everything works without internet.
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioSource } from 'expo-audio';
import * as Speech from 'expo-speech';
import { create } from 'zustand';
import { phrases, type PhraseId } from '../i18n/phrases';
import { computerClips, voiceClips } from '../i18n/voiceClips';
import { useApp } from '../store';
import { recordingUri } from './recordings';

export type Lang = 'ha' | 'en';
export type VoiceSource = 'phone' | 'app' | 'device' | 'none';

interface VoiceState {
  /** The phrase being read now. */
  playing: PhraseId | null;
  /** The phrase that has no recording yet, so the screen can explain. */
  missing: PhraseId | null;
  /** The voice that is playing now was made by a computer, so the screen must say so. */
  computer: boolean;
}

export const useVoice = create<VoiceState>(() => ({ playing: null, missing: null, computer: false }));

let player: AudioPlayer | null = null;
/** Goes up with every new request, so an old one stops quietly. */
let turn = 0;
let deviceVoices: Promise<Speech.Voice[]> | null = null;

const findDeviceVoice = async (lang: Lang) => {
  deviceVoices ??= Speech.getAvailableVoicesAsync().catch(() => []);
  const voices = await deviceVoices;
  // Android and browsers can fill this list late, so an empty answer is not kept.
  if (voices.length === 0) deviceVoices = null;
  return voices.find((v) => v.language.toLowerCase().startsWith(lang));
};

export async function voiceSource(id: PhraseId): Promise<VoiceSource> {
  if (useApp.getState().recordings[id]) return 'phone';
  if (voiceClips[id] !== undefined) return 'app';
  return (await findDeviceVoice('ha')) ? 'device' : 'none';
}

function releasePlayer() {
  player?.remove();
  player = null;
}

export function stopVoice(): void {
  turn += 1;
  releasePlayer();
  void Speech.stop().catch(() => undefined);
  useVoice.setState({ playing: null });
}

function playClip(source: AudioSource): Promise<void> {
  return new Promise((resolve, reject) => {
    const mine = createAudioPlayer(source);
    player = mine;
    // A file that cannot be opened never reports that it finished.
    const guard = setTimeout(() => {
      if (!mine.isLoaded) reject(new Error('The recording could not be opened'));
    }, 5000);
    mine.addListener('playbackStatusUpdate', (status) => {
      if (!status.didJustFinish) return;
      clearTimeout(guard);
      resolve();
    });
    mine.play();
  });
}

const speak = (text: string, lang: Lang, voice?: string) =>
  new Promise<void>((resolve, reject) => {
    Speech.speak(text, {
      language: lang === 'ha' ? 'ha' : 'en-GB',
      voice,
      rate: 0.92,
      onDone: () => resolve(),
      onStopped: () => resolve(),
      onError: reject,
    });
  });

async function playOne(id: PhraseId, lang: Lang): Promise<boolean> {
  if (lang === 'en') {
    useVoice.setState({ computer: true });
    await speak(phrases[id].en, 'en');
    return true;
  }
  const recording = useApp.getState().recordings[id];
  const clip = voiceClips[id];
  useVoice.setState({ computer: !recording && computerClips.includes(id) });
  if (recording) await playClip({ uri: recordingUri(recording.file) });
  else if (clip !== undefined) await playClip(clip);
  else {
    const voice = await findDeviceVoice('ha');
    if (!voice) return false;
    useVoice.setState({ computer: true });
    await speak(phrases[id].ha, 'ha', voice.identifier);
  }
  return true;
}

/** Plays one or more phrases, one after the other. */
export async function playPhrases(ids: readonly PhraseId[], lang: Lang): Promise<void> {
  stopVoice();
  const mine = turn;
  useVoice.setState({ missing: null });
  try {
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
    for (const id of ids) {
      if (mine !== turn) return;
      useVoice.setState({ playing: id });
      const played = await playOne(id, lang);
      if (mine !== turn) return;
      releasePlayer();
      if (!played) {
        useVoice.setState({ missing: id });
        return;
      }
    }
  } catch {
    if (mine === turn) useVoice.setState({ missing: useVoice.getState().playing });
  } finally {
    if (mine === turn) {
      releasePlayer();
      useVoice.setState({ playing: null });
    }
  }
}
