import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { Children, isValidElement, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text as RNText, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, ripples, space, tabular, tones, type Tone } from '../theme';
import { Backdrop } from './Backdrop';
import { SmallAction } from './Button';
import { Icon, Line, type IconName, type LineName } from './Icon';
import { Opening, Rise } from './Motion';
import { Press } from './Press';

export { Button } from './Button';
export { Press } from './Press';

type Variant = 'display' | 'title' | 'screen' | 'section' | 'strong' | 'body' | 'small' | 'number';

const type: Record<Variant, TextStyle> = {
  display: { fontFamily: fonts.head, fontSize: 34, lineHeight: 39, letterSpacing: -1.3 },
  title: { fontFamily: fonts.head, fontSize: 30, lineHeight: 35, letterSpacing: -1.1 },
  screen: { fontFamily: fonts.headBold, fontSize: 17.5, lineHeight: 23, letterSpacing: -0.3 },
  section: { fontFamily: fonts.headBold, fontSize: 16, lineHeight: 21, letterSpacing: -0.2 },
  strong: { fontFamily: fonts.semi, fontSize: 15.5, lineHeight: 20, letterSpacing: -0.1 },
  body: { fontFamily: fonts.body, fontSize: 15.5, lineHeight: 22 },
  small: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 18, color: colors.soft },
  number: { fontFamily: fonts.head, fontSize: 31, letterSpacing: -1, lineHeight: 37 },
};

export function Text({ variant = 'body', color, center, style, ...rest }: TextProps & { variant?: Variant; color?: string; center?: boolean }) {
  return (
    <RNText
      maxFontSizeMultiplier={1.4}
      {...rest}
      style={[{ color: colors.ink }, type[variant], color ? { color } : null, center ? styles.center : null, style]}
    />
  );
}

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
export function RoundButton({ icon, label, onPress, badge, size = 48 }: { icon: LineName; label: string; onPress: () => void; badge?: number; size?: number }) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={badge ? `${label}, ${badge} new` : label} onPress={onPress} shrink={0.94} ripple={ripples.onLight} round={size / 2} style={[styles.round, { width: size, height: size }]}>
      <View><Line name={icon} size={21} color={colors.ink} /></View>
      {badge ? (
        <View style={styles.badge}>
          <RNText maxFontSizeMultiplier={1} style={styles.badgeText}>{badge > 9 ? '9+' : badge}</RNText>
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
        <Text accessibilityRole="header" variant="screen" center style={styles.flex}>{title}</Text>
        {right ?? <View style={styles.balance} />}
      </View>
    );
  }
  return <Text accessibilityRole="header" variant="display" style={styles.headline}>{title}{second ? <Text variant="display" color={colors.faint}>{`\n${second}`}</Text> : null}</Text>;
}

/** One white cell. Rows are cells too. */
export function Cell({ children, pad = 14, style }: { children: ReactNode; pad?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.cell, { padding: pad }, style]}>{children}</View>;
}

/** A quiet grey frame that holds white cells. With `pad` everything goes into one cell. */
export function Card({ title, right, children, pad }: { title?: string; right?: ReactNode; children: ReactNode; pad?: number }) {
  return (
    <View style={styles.card}>
      {title ? (
        <View style={styles.cardHead}>
          <Text accessibilityRole="header" variant="section" style={styles.flex}>{title}</Text>
          {right}
        </View>
      ) : null}
      {pad === undefined ? <View style={styles.cells}>{children}</View> : <Cell pad={pad}>{children}</Cell>}
    </View>
  );
}

/** One white panel. */
export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

/** A thing: a line icon on a soft square. People are circles, so the two are never mixed up. */
export function Tile({ icon, size = 44, tone }: { icon: IconName; size?: number; tone?: Tone }) {
  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: Math.min(size * 0.32, 18) }, tone ? { backgroundColor: tones[tone].bg } : null]}>
      <Icon name={icon} size={Math.round(size * 0.5)} color={tone ? tones[tone].fg : colors.ink} width={size > 50 ? 1.4 : 1.6} />
    </View>
  );
}

export const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');

/** A person: the first letters of the name on plain grey. */
export function Avatar({ name, size = 44, dark }: { name: string; size?: number; /** For the one person who is next. */ dark?: boolean }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }, dark ? styles.avatarDark : null]}>
      <RNText maxFontSizeMultiplier={1.1} style={{ fontFamily: fonts.headBold, fontSize: Math.round(size * 0.33), letterSpacing: 0.2, color: dark ? colors.onAct : colors.ink }}>{initials(name)}</RNText>
    </View>
  );
}

export function Chip({ children, tone = 'grey', onPress, label }: { children: string | number; tone?: Tone; onPress?: () => void; label?: string }) {
  const t = tones[tone];
  if (onPress && tone === 'main') return <SmallAction title={String(children)} label={label} onPress={onPress} />;
  const text = <RNText maxFontSizeMultiplier={1.2} numberOfLines={1} style={[styles.chipText, { color: t.fg }]}>{children}</RNText>;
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
      {typeof right === 'string' ? <Text variant="small" style={styles.rowValue}>{right}</Text> : right}
      {right === undefined && onPress ? <View><Line name="go" size={18} color={colors.faint} width={1.8} /></View> : null}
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
        <Text variant="number" color={ink}>{value}</Text>
        {icon ? <View><Icon name={icon} size={20} color={on ? colors.onAct : colors.faint} /></View> : value > 0 && tone !== 'grey' ? <View style={[styles.statDot, { backgroundColor: tones[tone].solid }]} /> : null}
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
      <View><Icon name={icon} size={23} /></View>
      <Text maxFontSizeMultiplier={1.2} variant="small" color={colors.ink} style={styles.shortcutText}>{label}</Text>
    </Press>
  );
}

const noteIcon: Record<Tone, LineName> = { red: 'mark', amber: 'mark', green: 'check', grey: 'info', main: 'info' };

export function Note({ children, tone = 'grey' }: { children: ReactNode; tone?: Tone }) {
  return (
    <View style={[styles.note, { backgroundColor: tones[tone].bg }]}>
      <View style={[styles.noteDot, { backgroundColor: tones[tone].fg }]}><Line name={noteIcon[tone]} size={13} color="#FFFFFF" width={2.8} /></View>
      <Text style={styles.noteText} color={tones[tone].fg}>{children}</Text>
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

export const Hint = ({ children }: { children: string }) => <Text style={styles.hint} color={colors.soft}>{children}</Text>;

export function Empty({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View style={styles.empty}>
      <Tile icon={icon} size={64} />
      <Text variant="section" center>{title}</Text>
      <Text variant="small" center>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  page: { paddingHorizontal: space.page, gap: space.gap, flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  block: { gap: space.gap },
  top: { position: 'absolute', left: 0, right: 0, top: 0 },
  fade: { position: 'absolute', left: 0, right: 0, top: -26, bottom: 0 },
  footer: { paddingHorizontal: space.page, paddingTop: 10, width: '100%', maxWidth: 560, alignSelf: 'center' },
  actions: { gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  headline: { paddingHorizontal: 2, paddingTop: 6, paddingBottom: 10 },
  balance: { width: 48 },
  round: { borderRadius: 99, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -4, right: -4, minWidth: 21, height: 21, borderRadius: 11, paddingHorizontal: 5, backgroundColor: colors.red, borderWidth: 2, borderColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: colors.onRed, fontFamily: fonts.semi, fontSize: 11, lineHeight: 13 },
  card: { backgroundColor: colors.card, borderRadius: radius.card, padding: 6 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingTop: 9, paddingBottom: 11 },
  cells: { gap: 4 },
  cell: { backgroundColor: colors.inner, borderRadius: radius.inner },
  panel: { backgroundColor: colors.inner, borderRadius: radius.card, borderWidth: 1, borderColor: colors.line, padding: 18, gap: 16 },
  tile: { backgroundColor: colors.tile, alignItems: 'center', justifyContent: 'center' },
  avatar: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#E4E8E6' },
  avatarDark: { backgroundColor: colors.act },
  chip: { borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6, flexShrink: 0 },
  chipButton: { minHeight: 44, paddingHorizontal: 16, justifyContent: 'center' },
  chipText: { fontFamily: fonts.semi, fontSize: 13, lineHeight: 17, ...tabular },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 10, paddingLeft: 10, paddingRight: 14, borderRadius: radius.inner, backgroundColor: colors.inner },
  rowValue: { fontFamily: fonts.semi, fontSize: 14, color: colors.ink, ...tabular, textAlign: 'right', flexShrink: 0, maxWidth: '45%' },
  note: { borderRadius: radius.inner, paddingLeft: 13, paddingRight: 16, paddingVertical: 13, flexDirection: 'row', gap: 11 },
  noteDot: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  noteText: { flex: 1, minWidth: 0, fontSize: 14.5, lineHeight: 20, fontFamily: fonts.medium },
  stat: { flex: 1, minWidth: 0, borderRadius: radius.inner, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 13, gap: 2 },
  statOn: { backgroundColor: colors.act, borderColor: colors.act },
  statTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statDot: { width: 8, height: 8, borderRadius: 4 },
  shortcut: { gap: 12, paddingTop: 14 },
  shortcutText: { fontFamily: fonts.semi },
  assure: { borderRadius: radius.inner, borderWidth: 1, borderColor: colors.line, paddingLeft: 10, paddingRight: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  hint: { fontSize: 15, lineHeight: 21, paddingHorizontal: 2 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 28, paddingHorizontal: 20, backgroundColor: colors.inner, borderRadius: radius.inner },
});
