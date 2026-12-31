/**
 * Makes the Hausa recordings that ship inside the app.
 *
 *   ELEVENLABS_API_KEY=... ELEVENLABS_VOICE_ID=... npm run voice
 *       makes every phrase that has no recording yet, then links them all
 *   npm run voice -- --redo resultClinic danger
 *       makes these phrases again
 *   npm run voice -- --link
 *       no internet: only links the files that are in assets/voice,
 *       for example recordings made by a person (resultClinic.m4a, danger.wav, ...)
 *
 * The key is read from the environment and never written to a file.
 * A Hausa speaker must listen to every recording before the app is used with real people.
 * Needs Node 22.18 or newer, because it reads the phrases straight from TypeScript.
 */
import { readdir, writeFile, mkdir } from 'node:fs/promises';
import { parse } from 'node:path';
import { phrases, phraseIds } from '../src/i18n/phrases.ts';

const folder = new URL('../assets/voice/', import.meta.url);
const listFile = new URL('../src/i18n/voiceClips.ts', import.meta.url);
const audioTypes = ['.mp3', '.m4a', '.wav'];
/** Computer voices are saved as resultClinic.ai.mp3, so nobody can take them for a person. */
const AI = '.ai';
const phraseOf = (name) => (name.endsWith(AI) ? name.slice(0, -AI.length) : name);

const stop = (message) => {
  console.error(message);
  process.exit(1);
};

/** The recordings in the folder, as a map from phrase id to file name. */
async function findRecordings() {
  const files = (await readdir(folder)).sort().map((file) => parse(file));
  const audio = files.filter((file) => audioTypes.includes(file.ext));
  const unknown = audio.filter((file) => !phraseIds.includes(phraseOf(file.name)));
  if (unknown.length > 0) {
    stop(`These files do not match a phrase: ${unknown.map((f) => f.base).join(', ')}.\nUse these names: ${phraseIds.join(', ')}`);
  }
  // A person's recording wins from a computer voice.
  return new Map(audio.sort((a, b) => Number(b.name.endsWith(AI)) - Number(a.name.endsWith(AI))).map((file) => [phraseOf(file.name), file.base]));
}

async function makeRecording(id, key, voice) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_128`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: phrases[id].ha, model_id: 'eleven_v4', language_code: 'ha' }),
  });
  if (!response.ok) {
    stop(`ElevenLabs refused "${id}" (${response.status}): ${(await response.text()).slice(0, 300)}\nRecordings made so far are kept. Run this again to continue.`);
  }
  await writeFile(new URL(`${id}${AI}.mp3`, folder), Buffer.from(await response.arrayBuffer()));
}

async function link(recordings) {
  const lines = phraseIds.filter((id) => recordings.has(id)).map((id) => `  ${id}: require('../../assets/voice/${recordings.get(id)}'),\n`);
  const computer = phraseIds.filter((id) => recordings.get(id)?.includes(`${AI}.`)).map((id) => `'${id}'`);
  await writeFile(
    listFile,
    `/**
 * Hausa recordings that ship inside the app.
 * Written by \`npm run voice\`. Do not edit by hand.
 * A Hausa speaker must approve each recording before the app is used with real people. See voiceApproved.ts.
 */
import type { PhraseId } from './phrases';

export const voiceClips: Partial<Record<PhraseId, number>> = {${lines.length > 0 ? `\n${lines.join('')}` : ''}};

/** These were made by a computer voice. The app says so when it plays them. */
export const computerClips: readonly PhraseId[] = [${computer.join(', ')}];
`,
  );
}

const [option, ...names] = process.argv.slice(2);
if (option !== undefined && option !== '--redo' && option !== '--link') stop(`Unknown option: ${option}. Use --redo or --link.`);
const wrong = names.filter((name) => !phraseIds.includes(name));
if (wrong.length > 0) stop(`No such phrase: ${wrong.join(', ')}.\nUse: ${phraseIds.join(', ')}`);
if (option === '--redo' && names.length === 0) stop('Name at least one phrase after --redo.');

await mkdir(folder, { recursive: true });
const before = await findRecordings();

if (option !== '--link') {
  const { ELEVENLABS_API_KEY: key, ELEVENLABS_VOICE_ID: voice } = process.env;
  if (!key || !voice) stop('Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID first. Choose a voice in your ElevenLabs account.');
  const todo = option === '--redo' ? names : phraseIds.filter((id) => !before.has(id));
  const personal = todo.filter((id) => before.has(id) && !before.get(id).endsWith('.mp3'));
  if (personal.length > 0) stop(`Move these recordings out of assets/voice first: ${personal.map((id) => before.get(id)).join(', ')}`);
  for (const id of todo) {
    await makeRecording(id, key, voice);
    console.log(`Made ${id}`);
  }
}

const after = await findRecordings();
await link(after);
const missing = phraseIds.filter((id) => !after.has(id));
console.log(`${after.size} of ${phraseIds.length} phrases have a recording.`);
if (missing.length > 0) console.log(`Still missing: ${missing.join(', ')}`);
