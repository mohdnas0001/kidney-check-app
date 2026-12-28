import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

const sources = {
  normal: require('../../assets/sounds/chime.wav') as number,
  urgent: require('../../assets/sounds/urgent.wav') as number,
};
const players: Partial<Record<keyof typeof sources, AudioPlayer>> = {};

/** The in-app alert sound. A sound that fails must never stop the alert itself. */
export function chime(kind: keyof typeof sources): void {
  try {
    const player = (players[kind] ??= createAudioPlayer(sources[kind]));
    void player.seekTo(0).catch(() => undefined);
    player.play();
  } catch (e) {
    console.warn('The alert sound could not be played', e);
  }
}
