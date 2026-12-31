import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { Children, isValidElement, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, ripples, space, tabular, tones, type Tone } from '../theme';
import { Backdrop } from './Backdrop';
import { SmallAction } from './Button';
import { Icon, type IconName } from './Icon';
import { Opening, Rise } from './Motion';
import { Press } from './Press';
import { IconText, Text } from './Text';

export { Button } from './Button';
export { Press } from './Press';
export { IconText, Text } from './Text';

/** Opens a screen without letting a double tap open it twice. */
export const go = (href: string) => router.navigate(href as Href);
export const goBack = (fallback: string) => (router.canGoBack() ? router.back() : router.replace(fallback as Href));

interface ScreenProps {
  children: ReactNode;
  /** Stays at the bottom of the screen, above the keyboard. */
  footer?: ReactNode;
  /** Extra room for the floating tab bar. */
  tabs?: boolean;
  tone?: 'light' | 'emergency';
  /** How many parts at the top are there at once. They look the same on the next screen, so only what is new should move. */
  still?: number;
}

export function Screen({ children, footer, tabs, tone = 'light', still = 1 }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const red = tone === 'emergency';
  return (
    <View style={styles.fill}>
      <Backdrop tone={tone} />
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.fill}
          contentContainerStyle={[styles.page, { paddingTop: insets.top + 12, paddingBottom: tabs ? insets.bottom + 124 : 20 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Opening>
            {Children.toArray(children).map((child, i) => {
              const key = isValidElement(child) ? child.key : i;
              return i < still ? <View key={key} style={styles.block}>{child}</View> : <Rise key={key} index={i - still} style={styles.block}>{child}</Rise>;
            })}
          </Opening>
        </ScrollView>
        {footer ? (
          <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
            {/* The page fades out above the buttons, so nothing looks cut off. */}
            {red ? null : <LinearGradient pointerEvents="none" colors={['rgba(245,246,245,0)', 'rgba(245,246,245,0.96)', colors.bg]} locations={[0, 0.3, 1]} style={styles.fade} />}
            <View style={styles.actions}>{footer}</View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
      {/* Keeps the clock of the phone readable while the page scrolls under it. */}
      {red || insets.top === 0 ? null : <LinearGradient pointerEvents="none" colors={['rgba(245,246,245,0.98)', 'rgba(245,246,245,0)']} locations={[0.62, 1]} style={[styles.top, { height: insets.top + 14 }]} />}
    </View>
  );
}

/** A plain white circle with one mark in it. */
export function RoundButton({ icon, label, onPress, badge, size = 48 }: { icon: IconName; label: string; onPress: () => void; badge?: number; size?: number }) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={badge ? `${label}, ${badge} new` : label} onPress={onPress} shrink={0.94} ripple={ripples.onLight} round={size / 2} style={[styles.round, { width: size, height: size }]}>
      <View><Icon name={icon} /></View>
      {badge ? (
        <View style={styles.badge}>
          <Text variant="tiny" weight="semi" maxFontSizeMultiplier={1} color={colors.onRed}>{badge > 9 ? '9+' : badge}</Text>
        </View>
      ) : null}
    </Press>
  );
}

interface HeaderProps {
  title: string;
  /** A second line of the title, in grey. Only on the main screens. */
  second?: string;
  back?: string;
  onBack?: () => void;
  right?: ReactNode;
}

export function Header({ title, second, back, onBack, right }: HeaderProps) {
  const inner = back !== undefined || onBack !== undefined;
  if (inner) {
    return (
      <View style={styles.header}>
        <RoundButton icon="back" label="Back" onPress={onBack ?? (() => goBack(back ?? '/queue'))} />
        <Text accessibilityRole="header" variant="heading" center style={styles.flex}>{title}</Text>
        {right ?? <View style={styles.balance} />}
      </View>
    );
  }
  return <Text accessibilityRole="header" variant="display" style={styles.headline}>{title}{second ? <Text variant="display" color={colors.faint}>{`\n${second}`}</Text> : null}</Text>;
}

/** One white cell. Rows are cells too. */
export function Cell({ children, tight, style }: { children: ReactNode; /** For choices that bring their own frame. */ tight?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.cell, tight ? styles.tight : null, style]}>{children}</View>;
}

/** A quiet grey frame that holds white cells. With `whole` everything goes into one cell. */
export function Card({ title, right, children, whole }: { title?: string; right?: ReactNode; children: ReactNode; whole?: boolean }) {
  return (
    <View style={styles.card}>
      {title ? (
        <View style={styles.cardHead}>
          <Text accessibilityRole="header" variant="heading" style={styles.flex}>{title}</Text>
          {right}
        </View>
      ) : null}
      {whole ? <Cell>{children}</Cell> : <View style={styles.cells}>{children}</View>}
    </View>
  );
}

/** One white panel. */
export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

/** A thing: an icon on a soft square. People are circles, so the two are never mixed up. */
export function Tile({ icon, big, tone }: { icon: IconName; big?: boolean; tone?: Tone }) {
  return (
    <View style={[styles.tile, big ? styles.tileBig : null, tone ? { backgroundColor: tones[tone].bg } : null]}>
      <Icon name={icon} size={big ? 32 : 24} color={tone ? tones[tone].fg : colors.ink} />
    </View>
  );
}

export const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');

/** A person: the first letters of the name on plain grey. */
export function Avatar({ name, big }: { name: string; big?: boolean }) {
  return (
    <View style={[styles.avatar, big ? styles.avatarBig : null]}>
      <Text variant={big ? 'heading' : 'label'} weight="semi" maxFontSizeMultiplier={1.1}>{initials(name)}</Text>
    </View>
  );
}

export function Chip({ children, tone = 'grey', onPress, label }: { children: string | number; tone?: Tone; onPress?: () => void; label?: string }) {
  const t = tones[tone];
  if (onPress && tone === 'main') return <SmallAction title={String(children)} label={label} onPress={onPress} />;
  const text = <Text variant="label" weight="semi" maxFontSizeMultiplier={1.2} numberOfLines={1} color={t.fg} style={tabular}>{children}</Text>;
  if (!onPress) return <View style={[styles.chip, { backgroundColor: t.bg }]}>{text}</View>;
  return (
    <Press accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} shrink={0.96} style={[styles.chip, styles.chipButton, { backgroundColor: t.bg }]}>
      {text}
    </Press>
  );
}

interface RowProps {
  icon?: IconName;
  /** Used in place of the icon tile. */
  left?: ReactNode;
  title: string;
  sub?: string;
  /** Goes under the words, for example a small progress line. */
  below?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  danger?: boolean;
  label?: string;
}

export function Row({ icon, left, title, sub, below, right, onPress, danger, label }: RowProps) {
  const inner = (
    <>
      {left ?? (icon ? <Tile icon={icon} /> : null)}
      <View style={styles.flex}>
        <Text variant="strong" color={danger ? tones.red.fg : undefined}>{title}</Text>
        {sub ? <Text variant="small">{sub}</Text> : null}
        {below}
      </View>
      {typeof right === 'string' ? <Text variant="label" weight="semi" style={styles.rowValue}>{right}</Text> : right}
      {right === undefined && onPress ? <View style={styles.end}><Icon name="go" size={20} color={colors.soft} /></View> : null}
    </>
  );
  if (!onPress) return <View style={styles.row}>{inner}</View>;
  return (
    <Press accessibilityRole="button" accessibilityLabel={label} onPress={onPress} ripple={ripples.onLight} round={radius.inner} shrink={0.985} style={styles.row}>
      {inner}
    </Press>
  );
}

interface StatProps {
  value: number;
  label: string;
  icon?: IconName;
  tone?: Tone;
  on?: boolean;
  onPress?: () => void;
  hint?: string;
}

/** A number to know, or a filter to tap. The picked one turns black. */
export function Stat({ value, label, icon, tone = 'grey', on, onPress, hint }: StatProps) {
  const ink = on ? colors.onAct : colors.ink;
  const inner = (
    <>
      <View style={styles.statTop}>
        <Text variant="display" color={ink} style={tabular}>{value}</Text>
        {icon ? <View><Icon name={icon} size={20} color={ink} /></View> : value > 0 && tone !== 'grey' ? <View style={[styles.statDot, { backgroundColor: tones[tone].solid }]} /> : null}
      </View>
      <Text maxFontSizeMultiplier={1.2} variant="small" color={on ? colors.onAct : colors.soft}>{label}</Text>
    </>
  );
  if (!onPress) return <View style={styles.stat}>{inner}</View>;
  return <Press accessibilityRole="button" accessibilityLabel={hint} aria-pressed={on} onPress={onPress} ripple={on ? ripples.onDark : ripples.onLight} round={radius.inner} style={[styles.stat, on ? styles.statOn : null]}>{inner}</Press>;
}

/** Opens another part of the app. */
export function Shortcut({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Press accessibilityRole="button" onPress={onPress} ripple={ripples.onLight} round={radius.inner} shrink={0.97} style={[styles.stat, styles.shortcut]}>
      <View><Icon name={icon} /></View>
      <Text variant="label" weight="semi" maxFontSizeMultiplier={1.2}>{label}</Text>
    </Press>
  );
}

const noteIcon: Record<Tone, IconName> = { red: 'alert', amber: 'alertCircle', green: 'checkCircle', grey: 'info', main: 'info' };

export function Note({ children, tone = 'grey' }: { children: ReactNode; tone?: Tone }) {
  return (
    <View style={[styles.note, { backgroundColor: tones[tone].bg }]}>
      <IconText icon={noteIcon[tone]} variant="label" color={tones[tone].fg}>{children}</IconText>
    </View>
  );
}

/** Calm good news, for example that the records are safe. */
export function Assure({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View style={styles.assure}>
      <Tile icon={icon} />
      <View style={styles.flex}>
        <Text variant="strong">{title}</Text>
        <Text variant="small">{body}</Text>
      </View>
    </View>
  );
}

export const Hint = ({ children }: { children: string }) => <Text variant="small">{children}</Text>;

export function Empty({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View style={styles.empty}>
      <Tile icon={icon} big />
      <Text variant="heading" center>{title}</Text>
      <Text variant="small" center>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  /** The arrow does not fill its box, so the box is moved until the arrow itself stands on the edge. */
  end: { marginRight: -5 },
  page: { paddingHorizontal: space.page, gap: space.gap, flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  block: { gap: space.gap },
  top: { position: 'absolute', left: 0, right: 0, top: 0 },
  fade: { position: 'absolute', left: 0, right: 0, top: -26, bottom: 0 },
  footer: { paddingHorizontal: space.page, paddingTop: 10, width: '100%', maxWidth: 560, alignSelf: 'center' },
  actions: { gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  headline: { paddingTop: 8, paddingBottom: 8 },
  balance: { width: 48 },
  round: { borderRadius: 99, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -4, right: -4, minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 4, backgroundColor: colors.red, borderWidth: 2, borderColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: colors.card, borderRadius: radius.card, padding: space.card },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: space.inset, paddingTop: 8, paddingBottom: 12 },
  cells: { gap: 4 },
  cell: { backgroundColor: colors.inner, borderRadius: radius.inner, padding: space.inset },
  tight: { padding: space.card },
  panel: { backgroundColor: colors.inner, borderRadius: radius.card, borderWidth: 1, borderColor: colors.line, padding: space.card + space.inset - 1, gap: 16 },
  tile: { width: 44, height: 44, borderRadius: radius.tile, backgroundColor: colors.tile, alignItems: 'center', justifyContent: 'center' },
  tileBig: { width: 60, height: 60, borderRadius: radius.inner, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.tile },
  avatarBig: { width: 60, height: 60, borderRadius: 30 },
  chip: { borderRadius: 99, paddingHorizontal: 12, paddingVertical: 4, flexShrink: 0 },
  chipButton: { minHeight: 44, paddingHorizontal: 16, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingVertical: 10, paddingHorizontal: space.inset, borderRadius: radius.inner, backgroundColor: colors.inner },
  rowValue: { ...tabular, textAlign: 'right', flexShrink: 0, maxWidth: '45%' },
  note: { borderRadius: radius.inner, paddingHorizontal: space.card + space.inset, paddingVertical: 14 },
  stat: { flex: 1, minWidth: 0, borderRadius: radius.inner, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 13, paddingTop: 8, paddingBottom: 12 },
  statOn: { backgroundColor: colors.act, borderColor: colors.act },
  statTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statDot: { width: 8, height: 8, borderRadius: 4 },
  shortcut: { gap: 12, paddingTop: 13 },
  assure: { borderRadius: radius.inner, borderWidth: 1, borderColor: colors.line, paddingHorizontal: space.card + space.inset - 1, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 28, paddingHorizontal: 20, backgroundColor: colors.inner, borderRadius: radius.inner },
});
