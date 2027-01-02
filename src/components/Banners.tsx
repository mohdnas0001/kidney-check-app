import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppNotification } from '../domain/types';
import { useApp } from '../store';
import { colors, radius, shadowStrong } from '../theme';
import { categoryIcon } from './notificationIcons';
import { go, Press, RoundButton, Text, Tile } from './ui';

const STAY = 7000;
const MAX_SHOWN = 2;
/** "/visit/12/urine" becomes "/visit/12". */
const root = (href: string) => /^\/visit\/[^/]+/.exec(href)?.[0] ?? null;

function Banner({ item }: { item: AppNotification }) {
  const { readNotification, dismissBanner } = useApp.getState();
  const urgent = item.urgency === 'urgent';

  useEffect(() => {
    // An urgent alert stays until someone deals with it.
    if (urgent) return;
    const timer = setTimeout(() => dismissBanner(item.id), STAY);
    return () => clearTimeout(timer);
  }, [urgent, item.id, dismissBanner]);

  return (
    <Animated.View entering={FadeInUp.duration(260)} exiting={FadeOutUp.duration(160)} layout={LinearTransition} style={[styles.banner, urgent ? styles.urgent : null]}>
      <Press
        accessibilityRole="button"
        accessibilityLiveRegion={urgent ? 'assertive' : 'polite'}
        accessibilityLabel={`${item.title}. ${item.body}`}
        onPress={() => {
          readNotification(item.id);
          go(item.href);
        }}
        style={styles.press}
      >
        <Tile icon={categoryIcon[item.category]} />
        <View style={styles.text}>
          <Text variant="strong" color={urgent ? colors.onRed : undefined}>{item.title}</Text>
          <Text variant="small" color={urgent ? colors.onRedSoft : undefined}>{item.body}</Text>
        </View>
      </Press>
      <RoundButton icon="close" label="Close this alert" size={44} onPress={() => dismissBanner(item.id)} />
    </Animated.View>
  );
}

/** Alerts that came due while the app is open. The newest urgent ones come first. */
export function Banners() {
  const insets = useSafeAreaInsets();
  const banners = useApp((s) => s.banners);
  const pathname = usePathname();

  // The worker is already with this person, and the screen says the same thing.
  useEffect(() => {
    for (const b of banners) if (root(b.href) !== null && root(b.href) === root(pathname)) useApp.getState().readNotification(b.id);
  }, [banners, pathname]);

  const shown = [...banners].sort((a, b) => Number(b.urgency === 'urgent') - Number(a.urgency === 'urgent') || b.at - a.at).slice(0, MAX_SHOWN);
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { top: insets.top + 8 }]}>
      {shown.map((b) => <Banner key={b.id} item={b} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, zIndex: 10, paddingHorizontal: 12, gap: 8, width: '100%', maxWidth: 560, alignSelf: 'center' },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: radius.card, backgroundColor: colors.inner, borderWidth: 1, borderColor: colors.line, ...shadowStrong },
  urgent: { backgroundColor: colors.redDeep, borderColor: colors.redDeep },
  press: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, minWidth: 0 },
});
