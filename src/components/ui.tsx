import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { type ReactNode } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text as RNText, View,
  type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, shadow, space, tabular, tones, type Tone } from '../theme';
import { tap } from '../services/haptics';
import { Backdrop } from './Backdrop';
import { Icon, Line, type IconName, type LineName } from './Icon';

type Variant = 'display' | 'title' | 'screen' | 'section' | 'strong' | 'body' | 'small' | 'number';

const type: Record<Variant, TextStyle> = {
  display: { fontFamily: fonts.headBold, fontSize: 32, lineHeight: 38, letterSpacing: -0.9 },
  title: { fontFamily: fonts.headBold, fontSize: 27, lineHeight: 33, letterSpacing: -0.6 },
  screen: { fontFamily: fonts.headBold, fontSize: 21, lineHeight: 27, letterSpacing: -0.4 },
  section: { fontFamily: fonts.head, fontSize: 16.5, lineHeight: 22, letterSpacing: -0.1 },
  strong: { fontFamily: fonts.semi, fontSize: 15.5, lineHeight: 20 },
  body: { fontFamily: fonts.medium, fontSize: 15.5, lineHeight: 21 },
  small: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 18, color: colors.soft },
  number: { fontFamily: fonts.headBold, fontSize: 30, letterSpacing: -0.5, lineHeight: 36 },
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
}

export function Screen({ children, footer, tabs, tone = 'light' }: ScreenProps) {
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
          {children}
        </ScrollView>
        {footer ? (
          <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
            {/* The page fades out above the buttons, so nothing looks cut off. */}
            {red ? null : <LinearGradient pointerEvents="none" colors={['rgba(226,232,229,0)', 'rgba(226,232,229,0.94)', '#E1E7E4']} locations={[0, 0.34, 1]} style={styles.fade} />}
            {footer}
          </View>
        ) : null}
      </KeyboardAvoidingView>
      {/* Keeps the clock of the phone readable while the page scrolls under it. */}
      {red || insets.top === 0 ? null : <LinearGradient pointerEvents="none" colors={['rgba(243,246,244,0.96)', 'rgba(243,246,244,0)']} locations={[0.6, 1]} style={[styles.top, { height: insets.top + 14 }]} />}
    </View>
  );
}

export function RoundButton({ icon, label, onPress, badge, size = 48 }: { icon: LineName; label: string; onPress: () => void; badge?: number; size?: number }) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={badge ? `${label}, ${badge} new` : label} onPress={onPress} style={[styles.round, { width: size, height: size }]}>
      <Line name={icon} color={colors.ink} />
      {badge ? (
        <View style={styles.badge}>
          <RNText maxFontSizeMultiplier={1} style={styles.badgeText}>{badge > 9 ? '9+' : badge}</RNText>
        </View>
      ) : null}
    </Press>
  );
}

export function Header({ title, eyebrow, back, onBack, right }: { title: string; /** Small words above the title. */ eyebrow?: string; back?: string; onBack?: () => void; right?: ReactNode }) {
  const small = back !== undefined || onBack !== undefined;
  return (
    <View style={styles.header}>
      {small ? <RoundButton icon="back" label="Back" onPress={onBack ?? (() => goBack(back ?? '/queue'))} /> : null}
      <View style={styles.flex}>
        {eyebrow ? <Text variant="small" style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text accessibilityRole="header" variant={small ? 'screen' : 'title'}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

/** A pressable that gently shrinks and gives a small vibration. */
export function Press({ style, onPress, ...rest }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      {...rest}
      onPress={(e) => {
        tap();
        onPress?.(e);
      }}
      style={({ pressed }) => [style, pressed && !rest.disabled ? styles.pressed : null]}
    />
  );
}

/** An outer soft card that holds a lighter inner card, as in the reference designs. */
export function Card({ title, right, children, pad = 6 }: { title?: string; right?: ReactNode; children: ReactNode; pad?: number }) {
  return (
    <View style={styles.card}>
      {title ? (
        <View style={styles.cardHead}>
          <Text accessibilityRole="header" variant="section" style={styles.flex}>{title}</Text>
          {right}
        </View>
      ) : null}
      <View style={[styles.inner, { padding: pad }]}>{children}</View>
    </View>
  );
}

/** One raised light panel. */
export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function Tile({ icon, size = 46 }: { icon: IconName; size?: number }) {
  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: size * 0.35 }]}>
      <Icon name={icon} size={Math.round(size * 0.62)} />
    </View>
  );
}

export const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');

/** Calm tints that are never red, amber or green, because those colours mean something here. */
const tints = [
  { colors: ['#DCEAF8', '#B4CFEB'], ink: '#1F4468' },
  { colors: ['#E6DFF7', '#C6B8EA'], ink: '#43307A' },
  { colors: ['#D6EDEC', '#A8D3D1'], ink: '#17514F' },
  { colors: ['#F3DFEA', '#DFB8CD'], ink: '#6B2A4B' },
  { colors: ['#E4E7E9', '#C2CACF'], ink: '#35424A' },
] as const;
const tintOf = (name: string) => tints[[...name].reduce((sum, ch) => (sum * 47 + ch.charCodeAt(0)) % 9973, 25) % tints.length];

/** Each person keeps the same colour everywhere, so two open people are easy to tell apart. */
export function Avatar({ name, size = 46 }: { name: string; size?: number }) {
  const tint = tintOf(name);
  return (
    <LinearGradient colors={tint.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.avatar, { width: size, height: size, borderRadius: size * 0.36 }]}>
      <RNText maxFontSizeMultiplier={1.1} style={{ fontFamily: fonts.headBold, fontSize: Math.round(size * 0.35), color: tint.ink }}>{initials(name)}</RNText>
    </LinearGradient>
  );
}

export function Chip({ children, tone = 'grey', onPress, label }: { children: string | number; tone?: Tone; onPress?: () => void; label?: string }) {
  const t = tones[tone];
  const text = <RNText maxFontSizeMultiplier={1.2} numberOfLines={1} style={[styles.chipText, { color: t.fg }]}>{children}</RNText>;
  if (!onPress) return <View style={[styles.chip, { backgroundColor: t.bg }]}>{text}</View>;
  return (
    <Press accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} style={[styles.chip, styles.chipButton, { backgroundColor: t.bg }]}>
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
  last?: boolean;
  label?: string;
}

export function Row({ icon, left, title, sub, below, right, onPress, danger, last, label }: RowProps) {
  const inner = (
    <>
      {left ?? (icon ? <Tile icon={icon} /> : null)}
      <View style={styles.flex}>
        <Text variant="strong" color={danger ? tones.red.fg : undefined}>{title}</Text>
        {sub ? <Text variant="small">{sub}</Text> : null}
        {below}
      </View>
      {typeof right === 'string' ? <Text variant="small" style={styles.rowValue}>{right}</Text> : right}
      {right === undefined && onPress ? <Line name="go" size={20} color={colors.faint} /> : null}
    </>
  );
  const style = [styles.row, last ? null : styles.rowLine];
  if (!onPress) return <View style={style}>{inner}</View>;
  return (
    <Press accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={style}>
      {inner}
    </Press>
  );
}

type Kind = 'dark' | 'light' | 'red' | 'sage' | 'white' | 'clear';
const buttonColors: Record<Kind, { bg: string; fg: string }> = {
  dark: { bg: colors.ink, fg: '#FFFFFF' },
  light: { bg: colors.inner, fg: colors.ink },
  red: { bg: colors.red, fg: '#FFFFFF' },
  sage: { bg: colors.sageDark, fg: '#FFFFFF' },
  white: { bg: '#FFFFFF', fg: colors.redDeep },
  clear: { bg: 'transparent', fg: colors.ink },
};

interface ButtonProps {
  title: string;
  /** Smaller words after the title, used for the English under a Hausa answer. */
  sub?: string;
  kind?: Kind;
  icon?: LineName;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
  compact?: boolean;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({ title, sub, kind = 'dark', icon, onPress, disabled, busy, compact, color, style }: ButtonProps) {
  const c = disabled ? { bg: colors.disabled, fg: colors.disabledInk } : buttonColors[kind];
  const fg = color ?? c.fg;
  return (
    <Press
      accessibilityRole="button"
      aria-disabled={!!disabled} aria-busy={!!busy}
      disabled={disabled || busy}
      onPress={onPress}
      style={[styles.button, { backgroundColor: c.bg }, compact ? styles.buttonCompact : null, kind === 'clear' || disabled ? null : shadow, kind === 'light' && !disabled ? styles.buttonLight : null, style]}
    >
      {busy ? <ActivityIndicator color={fg} /> : icon ? <Line name={icon} size={20} color={fg} /> : null}
      <RNText maxFontSizeMultiplier={1.3} style={[styles.buttonText, compact ? styles.buttonTextCompact : null, { color: fg }]}>
        {title}
        {sub ? <RNText style={styles.buttonSub}>{`  ${sub}`}</RNText> : null}
      </RNText>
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

/** One big number with its meaning under it. */
export function Stat({ value, label, icon, tone = 'grey', on, onPress, hint }: StatProps) {
  const inner = (
    <>
      {icon ? <Icon name={icon} size={30} /> : <View style={[styles.statDot, { backgroundColor: on ? '#FFFFFF' : tones[tone].solid }]} />}
      <Text variant="number" color={on ? '#FFFFFF' : undefined} style={styles.statValue}>{value}</Text>
      <Text variant="small" color={on ? '#E3EAE6' : undefined} style={styles.statLabel}>{label}</Text>
    </>
  );
  if (!onPress) return <View style={styles.stat}>{inner}</View>;
  return <Press accessibilityRole="button" accessibilityLabel={hint} aria-pressed={on} onPress={onPress} style={[styles.stat, on ? styles.statOn : null]}>{inner}</Press>;
}

export function Note({ children, tone = 'grey' }: { children: ReactNode; tone?: Tone }) {
  return (
    <View style={[styles.note, { backgroundColor: tones[tone].bg }]}>
      <View style={[styles.noteBar, { backgroundColor: tones[tone].solid }]} />
      <Text style={styles.noteText} color={tones[tone].fg}>{children}</Text>
    </View>
  );
}

export const Hint = ({ children }: { children: string }) => <Text style={styles.hint} color={colors.soft}>{children}</Text>;
export const Divider = () => <View style={styles.divider} />;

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
  top: { position: 'absolute', left: 0, right: 0, top: 0 },
  fade: { position: 'absolute', left: 0, right: 0, top: -26, bottom: 0 },
  footer: { paddingHorizontal: space.page, paddingTop: 10, gap: 10, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  eyebrow: { fontFamily: fonts.medium, paddingBottom: 1 },
  round: { borderRadius: 99, backgroundColor: colors.inner, borderWidth: 1, borderColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow },
  badge: { position: 'absolute', top: -3, right: -3, minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: colors.red, borderWidth: 2, borderColor: colors.bgTop, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFFFFF', fontFamily: fonts.semi, fontSize: 10.5, lineHeight: 13 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.985 }] },
  card: { backgroundColor: colors.card, borderColor: colors.white, borderWidth: 1, borderRadius: radius.card, padding: 7, ...shadow },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingTop: 9, paddingBottom: 10 },
  inner: { backgroundColor: colors.inner, borderRadius: radius.inner },
  panel: { backgroundColor: colors.inner, borderColor: colors.white, borderWidth: 1, borderRadius: radius.card, padding: 20, gap: 14, ...shadow },
  tile: { backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow },
  avatar: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)' },
  chip: { borderRadius: 99, paddingHorizontal: 13, paddingVertical: 7, flexShrink: 0 },
  chipButton: { minHeight: 40, paddingHorizontal: 16, justifyContent: 'center' },
  chipText: { fontFamily: fonts.semi, fontSize: 13, lineHeight: 17, ...tabular },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 9, paddingLeft: 6, paddingRight: 8 },
  rowLine: { borderBottomWidth: 1, borderBottomColor: colors.line },
  rowValue: { fontFamily: fonts.semi, fontSize: 14, color: colors.ink, ...tabular, textAlign: 'right', flexShrink: 0, maxWidth: '45%' },
  button: { minHeight: 58, borderRadius: 29, paddingHorizontal: 22, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  buttonLight: { borderWidth: 1, borderColor: '#E3E9E6' },
  buttonCompact: { minHeight: 46, borderRadius: 23, paddingHorizontal: 16 },
  buttonText: { fontFamily: fonts.head, fontSize: 17, lineHeight: 22, textAlign: 'center', flexShrink: 1 },
  buttonTextCompact: { fontSize: 15, lineHeight: 20 },
  buttonSub: { fontFamily: fonts.body, fontSize: 15 },
  note: { borderRadius: 20, paddingLeft: 14, paddingRight: 16, paddingVertical: 13, flexDirection: 'row', gap: 12 },
  noteBar: { width: 4, borderRadius: 2, alignSelf: 'stretch' },
  noteText: { flex: 1, minWidth: 0, fontSize: 14.5, lineHeight: 20, fontFamily: fonts.medium },
  stat: { flex: 1, minWidth: 0, borderRadius: 24, backgroundColor: colors.inner, borderWidth: 1, borderColor: colors.white, paddingHorizontal: 14, paddingTop: 15, paddingBottom: 14, ...shadow },
  statOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  statDot: { width: 10, height: 10, borderRadius: 5, marginTop: 2, marginBottom: 4 },
  statValue: { fontSize: 32, lineHeight: 38, marginTop: 6 },
  statLabel: { lineHeight: 17 },
  hint: { fontSize: 15, lineHeight: 21, fontFamily: fonts.body, paddingHorizontal: 4 },
  divider: { height: 1, backgroundColor: colors.line, marginHorizontal: 6 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 28, paddingHorizontal: 20 },
});
