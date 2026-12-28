import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Segmented, Toggle } from '../../../components/form';
import { Avatar, Button, Card, Chip, go, Header, Note, Row, Screen, Text } from '../../../components/ui';
import { RULES_VERSION } from '../../../domain/rules';
import { plural } from '../../../domain/time';
import { phraseIds } from '../../../i18n/phrases';
import { voiceClips } from '../../../i18n/voiceClips';
import { askBiometrics, canUseBiometrics } from '../../../services/biometrics';
import { confirm } from '../../../services/confirm';
import { signOut } from '../../../services/session';
import { useApp } from '../../../store';

export default function Settings() {
  const { user, settings, outbox, recordings } = useApp();
  const { updateSettings, lock } = useApp.getState();
  const [canFinger, setCanFinger] = useState(false);
  const ready = phraseIds.filter((id) => recordings[id] || voiceClips[id] !== undefined).length;
  const onCount = Object.values(settings.notifications.categories).filter(Boolean).length;

  useEffect(() => void canUseBiometrics().then(setCanFinger), []);
  if (!user) return null;

  const toggle = (key: 'showEnglish' | 'timerSound' | 'demoTimers' | 'offline', label: string) => (
    <Toggle label={label} value={settings[key]} onChange={(v) => updateSettings({ [key]: v })} />
  );
  const setFinger = async (on: boolean) => updateSettings({ fingerprint: on && (await askBiometrics()) });

  const leave = () =>
    confirm('Sign out?', 'All records of people are removed from this phone. You need internet to sign in again.', 'Sign out', () => void signOut(), true);

  return (
    <Screen
      footer={
        <View style={styles.footer}>
          <Button title="Lock" kind="light" compact style={styles.half} onPress={() => { router.dismissTo('/queue'); lock(); }} />
          <Button title="Sign out" kind="light" compact color="#A92A24" style={styles.half} disabled={outbox.length > 0} onPress={leave} />
        </View>
      }
    >
      <Header title="Settings" back="/queue" />
      <Card pad={12}>
        <View style={styles.me}>
          <Avatar name={user.name} size={60} />
          <View style={styles.words}>
            <Text variant="screen">{user.name}</Text>
            <Text variant="small">{`${user.role}, ${user.town}`}</Text>
          </View>
        </View>
      </Card>

      <Card title="Language for patients">
        <View style={styles.segment}>
          <Segmented label="Language for patients" options={[{ value: 'ha', label: 'Hausa' }, { value: 'en', label: 'English' }]} value={settings.patientLanguage} onChange={(patientLanguage) => updateSettings({ patientLanguage })} />
        </View>
        <Row icon="globe" title="Show English under Hausa" right={toggle('showEnglish', 'Show English under Hausa')} />
        <Row icon="mic" title="Hausa voice" sub={`${ready} of ${phraseIds.length} phrases recorded`} last onPress={() => go('/settings/voice')} />
      </Card>

      <Card title="Alerts">
        <Row icon="bell" title="What to alert me about" sub={settings.notifications.enabled ? `${plural(onCount, 'kind')} on` : 'All alerts are off'} onPress={() => go('/settings/alerts')} />
        <Row icon="clock" title="Sound when a timer ends" last right={toggle('timerSound', 'Sound when a timer ends')} />
      </Card>

      <Card title="Privacy and help">
        <Row icon="shield" title="Change PIN" onPress={() => go('/settings/change-pin')} />
        <Row icon="person" title="Open with fingerprint or face" sub={canFinger ? undefined : 'Not set up on this phone'} right={<Toggle label="Open with fingerprint or face" value={settings.fingerprint} disabled={!canFinger} onChange={(v) => void setFinger(v)} />} />
        <Row icon="phone" title="Lost phone" sub="Lock it from another phone" onPress={() => go('/settings/lost-phone')} />
        <Row icon="help" title="How to use the app" last onPress={() => go('/settings/help')} />
      </Card>

      <Card title="For the demo" right={<Chip>Test only</Chip>}>
        <Row icon="clock" title="Short timers" sub="20 seconds in place of 5 minutes" right={toggle('demoTimers', 'Short timers')} />
        <Row icon="cloud" title="Pretend there is no internet" sub="Records wait on the phone" last right={toggle('offline', 'Pretend there is no internet')} />
      </Card>
      {outbox.length > 0 ? <Note tone="amber">{`${plural(outbox.length, 'record')} not sent yet. Send them on the Today screen before you sign out.`}</Note> : null}
      <Text variant="small" center>{`Version ${Constants.expoConfig?.version ?? '1.0.0'}, rules ${RULES_VERSION}. Made-up people only.`}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  me: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  words: { flex: 1, minWidth: 0, gap: 2 },
  segment: { padding: 6 },
  footer: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
});
