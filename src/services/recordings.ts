import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import type { PhraseId } from '../i18n/phrases';

const web = Platform.OS === 'web';
const folder = () => new Directory(Paths.document, 'voice');

/**
 * Moves a new recording out of the temporary folder, so the phone does not clean it up.
 * Returns the file name, not the full path: an app update can move the folder on iOS.
 */
export async function keepRecording(id: PhraseId, uri: string): Promise<string> {
  if (web) return uri;
  const dir = folder();
  if (!dir.exists) dir.create({ intermediates: true });
  const target = new File(dir, `${id}-${Date.now()}.m4a`);
  await new File(uri).copy(target);
  return target.name;
}

export const recordingUri = (file: string) => (web ? file : new File(folder(), file).uri);

export function removeRecording(name: string): void {
  if (web) return;
  const file = new File(folder(), name);
  if (file.exists) file.delete();
}
