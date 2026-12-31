import { StyleSheet, View } from 'react-native';
import { FOLLOW_UP, type FollowUp } from '../domain/followUp';
import { colors, fonts, tones } from '../theme';
import { Line, type LineName } from './Icon';
import { Text } from './ui';

type State = 'done' | 'now' | 'next';

/** Where a missed visit is: three calls, then a home visit, then the supervisor. */
function plan(f: FollowUp, visited: boolean): { icon: LineName; label: string; state: State }[] {
  const calling = f.action === 'call' || f.action === 'callAgain';
  const calls = Array.from({ length: FOLLOW_UP.maxCalls }, (_, i) => ({
    icon: 'call' as const, label: `Call ${i + 1}`, state: (i < f.calls ? 'done' : calling && i === f.calls ? 'now' : 'next') as State,
  }));
  return [
    ...calls,
    { icon: 'home', label: `Day ${FOLLOW_UP.homeVisitDay}`, state: visited ? 'done' : f.action === 'homeVisit' ? 'now' : 'next' },
    { icon: 'user', label: `Day ${FOLLOW_UP.supervisorDay}`, state: f.appointment.handedToSupervisor ? 'done' : f.action === 'supervisor' ? 'now' : 'next' },
  ];
}

export function FollowTrack({ item, visited = false, big }: { item: FollowUp; visited?: boolean; big?: boolean }) {
  const size = big ? 42 : 25;
  const steps = plan(item, visited);
  const now = steps.find((s) => s.state === 'now');
  return (
    <View accessible accessibilityLabel={`${steps.filter((s) => s.state === 'done').length} of ${steps.length} steps done${now ? `, next is ${now.label}` : ''}`} style={[styles.row, big ? styles.big : null]}>
      {steps.map((s, i) => {
        const look = s.state === 'done' ? styles.done : s.state === 'now' ? { backgroundColor: tones[item.tone].bg, borderColor: tones[item.tone].solid } : styles.next;
        const ink = s.state === 'done' ? colors.onAct : s.state === 'now' ? tones[item.tone].fg : colors.faint;
        return (
          <View key={s.label} style={[styles.step, big ? styles.stepBig : null]}>
            {i > 0 ? <View style={[styles.link, { top: size / 2 - 1 }, big ? { left: '-50%', right: '50%', marginHorizontal: size / 2 } : styles.linkSmall, steps[i - 1].state === 'done' && s.state !== 'next' ? styles.linkOn : null]} /> : null}
            <View style={[styles.node, { width: size, height: size, borderRadius: size / 2 }, look]}>
              <Line name={s.icon} size={big ? 19 : 13} color={ink} width={big ? 1.7 : 2.2} />
            </View>
            {big ? <Text maxFontSizeMultiplier={1.1} style={styles.label} color={s.state === 'next' ? colors.soft : colors.ink} center>{s.label}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 9, paddingTop: 7 },
  big: { gap: 0, paddingTop: 4, paddingBottom: 4 },
  step: { alignItems: 'center' },
  stepBig: { flex: 1, gap: 6 },
  node: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.2 },
  done: { backgroundColor: colors.act, borderColor: colors.act },
  next: { backgroundColor: colors.white, borderColor: '#C3CBC7' },
  link: { position: 'absolute', height: 1.5, backgroundColor: '#C3CBC7' },
  linkSmall: { width: 9, left: -9 },
  linkOn: { backgroundColor: colors.act },
  label: { fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 16 },
});
