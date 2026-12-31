import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { Children, isValidElement, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text as RNText, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, gradients, radius, shadow, space, tabular, tones, type Tone } from '../theme';
import { Backdrop } from './Backdrop';
import { SmallAction } from './Button';
import { Icon, Line, type IconName, type LineName } from './Icon';
import { Opening, Rise } from './Motion';
import { Press } from './Press';

export { Button } from './Button';
export { Press } from './Press';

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
            {red ? null : <LinearGradient pointerEvents="none" colors={['rgba(238,242,240,0)', 'rgba(238,242,240,0.95)', colors.bgBottom]} locations={[0, 0.3, 1]} style={styles.fade} />}
            <View style={styles.actions}>{footer}</View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
      {/* Keeps the clock of the phone readable while the page scrolls under it. */}
      {red || insets.top === 0 ? null : <LinearGradient pointerEvents="none" colors={['rgba(221,239,247,0.96)', 'rgba(221,239,247,0)']} locations={[0.6, 1]} style={[styles.top, { height: insets.top + 14 }]} />}
    </View>
  );
}

export function RoundButton({ icon, label, onPress, badge, size = 48 }: { icon: LineName; label: string; onPress: () => void; badge?: number; size?: number }) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={badge ? `${label}, ${badge} new` : label} onPress={onPress} shrink={0.9} ripple={tones.green.bg} round={size / 2} style={[styles.round, { width: size, height: size }]}>
      <View><Line name={icon} color={colors.ink} /></View>
      {badge ? (
        <View style={styles.badge}>
          <RNText maxFontSizeMultiplier={1} style={styles.badgeText}>{badge > 9 ? '9+' : badge}</RNText>
        </View>
      ) : null}
    </Press>
  );
}

export function Header({ title, eyebrow, back, onBack, right }: { title: string; /** Small words above the title. */ eyebrow?: string; back?: string; onBack?: () => void; right?: ReactNode }) {
  const inner = back !== undefined || onBack !== undefined;
  return (
    <View style={styles.header}>
      {inner ? <RoundButton icon="back" label="Back" onPress={onBack ?? (() => goBack(back ?? '/queue'))} /> : null}
      <View style={styles.flex}>
        {eyebrow ? <Text variant="small" style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text accessibilityRole="header" variant={inner ? 'screen' : 'title'} center={inner}>{title}</Text>
      </View>
      {right ?? (inner ? <View style={styles.balance} /> : null)}
    </View>
  );
}

/** One white cell. Rows are cells too. */
export function Cell({ children, pad = 14, style }: { children: ReactNode; pad?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.cell, { padding: pad }, style]}>{children}</View>;
}

/** A see-through frame that holds white cells. With `pad` everything goes into one cell. */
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

/** One raised light panel. */
export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function Tile({ icon, size = 46 }: { icon: IconName; size?: number }) {
  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: size * 0.34 }]}>
      <Icon name={icon} size={Math.round(size * 0.6)} />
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
  if (onPress && tone === 'main') return <SmallAction title={String(children)} label={label} onPress={onPress} />;
  const text = <RNText maxFontSizeMultiplier={1.2} numberOfLines={1} style={[styles.chipText, { color: t.fg }]}>{children}</RNText>;
  if (!onPress) return <View style={[styles.chip, { backgroundColor: t.bg }]}>{text}</View>;
  return (
    <Press accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} shrink={0.94} style={[styles.chip, styles.chipButton, { backgroundColor: t.bg }]}>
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
      {right === undefined && onPress ? <View><Line name="go" size={19} color={colors.faint} width={2.2} /></View> : null}
    </>
  );
  if (!onPress) return <View style={styles.row}>{inner}</View>;
  return (
    <Press accessibilityRole="button" accessibilityLabel={label} onPress={onPress} ripple={tones.green.bg} round={radius.inner} shrink={0.98} style={styles.row}>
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

/** A raised tile with a white ball: a number to know, or a filter to tap. */
export function Stat({ value, label, icon, tone = 'grey', on, onPress, hint }: StatProps) {
  const ink = on ? colors.onLeaf : colors.ink;
  const inner = (
    <>
      {on ? <LinearGradient pointerEvents="none" colors={gradients.leaf} style={styles.statFill} /> : null}
      <View style={styles.statBall}>
        {icon ? <Icon name={icon} size={30} /> : <Text variant="number" color={tone === 'grey' ? colors.ink : tones[tone].fg} style={styles.statInBall}>{value}</Text>}
      </View>
      {icon ? <Text variant="number" color={ink} style={styles.statValue}>{value}</Text> : null}
      <Text maxFontSizeMultiplier={1.2} variant="small" color={ink} center style={styles.statLabel}>{label}</Text>
    </>
  );
  if (!onPress) return <View style={styles.stat}>{inner}</View>;
  return <Press accessibilityRole="button" accessibilityLabel={hint} aria-pressed={on} onPress={onPress} ripple={tones.green.bg} round={26} style={styles.stat}>{inner}</Press>;
}

/** A small raised tile that opens another part of the app. */
export function Shortcut({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Press accessibilityRole="button" onPress={onPress} ripple={tones.green.bg} round={26} shrink={0.95} style={styles.stat}>
      <View style={styles.statBall}><Icon name={icon} size={30} /></View>
      <Text maxFontSizeMultiplier={1.2} variant="small" color={colors.ink} center style={styles.statLabel}>{label}</Text>
    </Press>
  );
}

const noteIcon: Record<Tone, LineName> = { red: 'mark', amber: 'mark', green: 'check', grey: 'info', main: 'info' };

export function Note({ children, tone = 'grey' }: { children: ReactNode; tone?: Tone }) {
  return (
    <View style={[styles.note, { backgroundColor: tones[tone].bg }]}>
      <View style={[styles.noteDot, { backgroundColor: tones[tone].solid }]}><Line name={noteIcon[tone]} size={14} color="#FFFFFF" width={3} /></View>
      <Text style={styles.noteText} color={tones[tone].fg}>{children}</Text>
    </View>
  );
}

/** Calm good news with a picture, for example that the records are safe. */
export function Assure({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <LinearGradient colors={['#D5F0CB', '#EDF8E9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.assure}>
      <View style={styles.flex}>
        <Text variant="section">{title}</Text>
        <Text variant="small" style={styles.assureText}>{body}</Text>
      </View>
      <View style={styles.assureIcon}><Icon name={icon} size={66} /></View>
    </LinearGradient>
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
  actions: { gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  balance: { width: 48 },
  eyebrow: { fontFamily: fonts.medium, paddingBottom: 1 },
  round: { borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.86)', borderWidth: 1, borderColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow },
  badge: { position: 'absolute', top: -3, right: -3, minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: colors.red, borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFFFFF', fontFamily: fonts.semi, fontSize: 10.5, lineHeight: 13 },
  card: { backgroundColor: colors.card, borderColor: 'rgba(255,255,255,0.9)', borderWidth: 1.5, borderRadius: radius.card, padding: 6, ...shadow },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 13, paddingTop: 9, paddingBottom: 11 },
  cells: { gap: 6 },
  cell: { backgroundColor: colors.inner, borderRadius: radius.inner },
  panel: { backgroundColor: colors.inner, borderColor: colors.white, borderWidth: 1, borderRadius: radius.card, padding: 20, gap: 14, ...shadow },
  tile: { backgroundColor: colors.tile, borderWidth: 1, borderColor: '#F7FBFB', alignItems: 'center', justifyContent: 'center' },
  avatar: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)' },
  chip: { borderRadius: 99, paddingHorizontal: 13, paddingVertical: 7, flexShrink: 0 },
  chipButton: { minHeight: 42, paddingHorizontal: 16, justifyContent: 'center' },
  chipText: { fontFamily: fonts.semi, fontSize: 13, lineHeight: 17, ...tabular },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 9, paddingLeft: 9, paddingRight: 13, borderRadius: radius.inner, backgroundColor: colors.inner },
  rowValue: { fontFamily: fonts.semi, fontSize: 14, color: colors.ink, ...tabular, textAlign: 'right', flexShrink: 0, maxWidth: '45%' },
  note: { borderRadius: 22, paddingLeft: 13, paddingRight: 16, paddingVertical: 13, flexDirection: 'row', gap: 11 },
  noteDot: { width: 21, height: 21, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  noteText: { flex: 1, minWidth: 0, fontSize: 14.5, lineHeight: 20, fontFamily: fonts.medium },
  stat: { flex: 1, minWidth: 0, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.62)', borderWidth: 1.5, borderColor: colors.white, paddingHorizontal: 8, paddingTop: 13, paddingBottom: 13, alignItems: 'center', ...shadow },
  statFill: { ...StyleSheet.absoluteFill, borderRadius: 24 },
  statBall: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', ...shadow },
  statInBall: { fontSize: 25, lineHeight: 31 },
  statValue: { fontSize: 25, lineHeight: 31, marginTop: 6 },
  statLabel: { fontFamily: fonts.semi, lineHeight: 17, marginTop: 7 },
  assure: { borderRadius: radius.card, borderWidth: 1.5, borderColor: '#FFFFFF', paddingLeft: 20, paddingRight: 14, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', gap: 12, ...shadow },
  assureText: { paddingTop: 3, color: '#3F5347' },
  assureIcon: { transform: [{ rotate: '7deg' }] },
  hint: { fontSize: 15, lineHeight: 21, fontFamily: fonts.body, paddingHorizontal: 4, textAlign: 'center' },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 28, paddingHorizontal: 20, backgroundColor: colors.inner, borderRadius: radius.inner },
});
