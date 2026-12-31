import { useId, type ReactNode } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

/** Soft, colourful objects, used on tiles. */
export type IconName =
  | 'cuff' | 'cup' | 'card' | 'phone' | 'battery' | 'calendar' | 'clock' | 'bell' | 'shield' | 'drop' | 'kidney' | 'heart'
  | 'family' | 'hospital' | 'home' | 'bus' | 'kit' | 'fever' | 'cloud' | 'globe' | 'pin' | 'money' | 'mosque' | 'market'
  | 'person' | 'help' | 'alert' | 'chart' | 'mic' | 'message' | 'moon' | 'lungs' | 'dizzy';

/** Light, middle and dark side of each colour. Together they make a shape look round. */
const palette = {
  blue: ['#A5CEFF', '#4E92EA', '#2560BC'],
  red: ['#FFB3A8', '#EC5B50', '#BE2A25'],
  yellow: ['#FFE7A3', '#FABD45', '#DE8411'],
  green: ['#D2F3C3', '#7AC665', '#3B8B3A'],
  violet: ['#DDD0FF', '#A088EA', '#6A4BC7'],
  dark: ['#87918C', '#4B5650', '#1F2824'],
  white: ['#FFFFFF', '#F0F4F2', '#C3CFC9'],
  skin: ['#DBA57E', '#AE7550', '#7C4A2D'],
  organ: ['#FFB9A8', '#E07765', '#A93B31'],
  glass: ['#FFFFFF', '#E1ECF2', '#B4C8D4'],
  screen: ['#F0FBEC', '#CBEBBF', '#94CE85'],
} as const;
type Shade = keyof typeof palette;

export function Icon({ name, size = 30 }: { name: IconName; size?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const used = new Set<Shade>();
  const f = (shade: Shade) => {
    used.add(shade);
    return `url(#${id}-${shade})`;
  };
  const rect = (x: number, y: number, w: number, h: number, r: number, fill: string) => <Rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />;
  const dot = (cx: number, cy: number, r: number, fill: string) => <Circle cx={cx} cy={cy} r={r} fill={fill} />;
  const path = (d: string, fill: string) => <Path d={d} fill={fill} />;
  const line = (d: string, stroke: string, width = 2) => (
    <Path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
  );

  const shapes: Record<IconName, () => ReactNode> = {
    cuff: () => <>{line('M20 22c6 1 6-4 5.5-8', '#4B5650', 2)}{rect(19.5, 2, 11, 13, 3.5, f('blue'))}{line('M23 4.5v8', '#D5E7FF', 1.6)}{rect(2, 10, 20, 19, 5, f('white'))}{rect(4.5, 13, 15, 8, 2, f('dark'))}{line('M6.5 17.4h2.4l1.4-2.8 2.2 4.8 1.4-2h3.4', '#A9F08F', 1.6)}{dot(8, 25, 1.9, f('green'))}{dot(15.5, 25, 1.5, '#A5B2AB')}</>,
    cup: () => <>{path('M7 10h18l-2 17a3 3 0 0 1-3 2.6h-8A3 3 0 0 1 9 27z', f('glass'))}{path('M8 17h16l-1.2 9.6a2.4 2.4 0 0 1-2.4 2h-8.8a2.4 2.4 0 0 1-2.4-2z', f('yellow'))}{rect(5, 4, 22, 7, 3, f('blue'))}</>,
    card: () => <>{rect(3, 7, 26, 18, 4, f('green'))}{rect(7, 11, 10, 10, 2, '#fff')}{rect(8.5, 12.5, 3, 3, 0.6, '#2B2E2D')}{rect(13, 12.5, 2.5, 2.5, 0.6, '#2B2E2D')}{rect(8.5, 17, 2.5, 2.5, 0.6, '#2B2E2D')}{rect(12.5, 16.5, 3, 3, 0.6, '#2B2E2D')}{line('M20 13h5M20 17h5', '#fff', 1.8)}</>,
    phone: () => <>{rect(8, 2, 16, 28, 4, f('dark'))}{rect(10, 5, 12, 20, 2, f('screen'))}{dot(16, 27.5, 1, '#fff')}</>,
    battery: () => <>{rect(3, 9, 23, 14, 4, f('white'))}{rect(26, 13, 3, 6, 1.5, '#8A9591')}{rect(5.5, 11.5, 15, 9, 2, f('green'))}</>,
    calendar: () => <>{rect(4, 6, 24, 22, 5, f('white'))}{path('M4 11a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v2H4z', f('red'))}{line('M10 3.5v5M22 3.5v5', '#59605D', 2.4)}{[18, 23].flatMap((y) => [10, 16, 22].map((x) => <Circle key={`${x}-${y}`} cx={x} cy={y} r={1.5} fill="#59605D" />))}</>,
    clock: () => <>{dot(16, 16, 13, f('blue'))}{dot(16, 16, 9.5, '#fff')}{line('M16 10.5V16l4 2.5', '#2B2E2D', 2.2)}</>,
    bell: () => <>{path('M16 4a8 8 0 0 0-8 8v6l-3 5h22l-3-5v-6a8 8 0 0 0-8-8z', f('yellow'))}{dot(16, 26, 3, '#D08A1C')}</>,
    shield: () => <>{path('M16 2l12 4v10c0 7-5 11.5-12 14C9 27.5 4 23 4 16V6z', f('violet'))}{rect(11, 14, 10, 8, 2.5, '#fff')}{line('M13 14v-2a3 3 0 0 1 6 0v2', '#fff')}</>,
    drop: () => <>{path('M16 2c5 7 9 11 9 17a9 9 0 0 1-18 0c0-6 4-10 9-17z', f('red'))}{line('M11.5 19a4.5 4.5 0 0 0 3 4.5', '#FFD6D1')}</>,
    kidney: () => <>{path('M13 5C7 3 3 8 3 15s4 12 8.5 11.5C16 26 14 20 12 17.5 10.5 15 12 13 13.5 11 15 9 15 6 13 5z', f('organ'))}{path('M19 5c6-2 10 3 10 10s-4 12-8.5 11.5C16 26 18 20 20 17.5c1.5-2.5 0-4.5-1.5-6.5C17 9 17 6 19 5z', f('organ'))}</>,
    heart: () => <>{path('M16 28C6 21 3 16 3 11a6.5 6.5 0 0 1 13-2 6.5 6.5 0 0 1 13 2c0 5-3 10-13 17z', f('red'))}{line('M7 11a3 3 0 0 1 3-3', '#FFD6D1')}</>,
    family: () => <>{dot(11, 10, 5, f('yellow'))}{path('M2 27c0-6 4-10 9-10s9 4 9 10z', f('blue'))}{dot(23, 13, 4, f('skin'))}{path('M16 28c0-5 3-8 7-8s7 3 7 8z', f('green'))}</>,
    hospital: () => <>{rect(5, 6, 22, 24, 3, f('white'))}{rect(5, 6, 22, 6, 3, f('blue'))}{path('M14 14h4v4h4v4h-4v4h-4v-4h-4v-4h4z', f('red'))}</>,
    home: () => <>{path('M6 14h20v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z', f('white'))}{path('M16 3l14 12-2 2.5L16 7.5 4 17.5 2 15z', f('red'))}{rect(13, 19, 6, 10, 1.5, f('green'))}</>,
    bus: () => <>{rect(3, 7, 26, 17, 4, f('blue'))}{rect(6, 10, 8, 6, 1.5, '#E8F3FF')}{rect(16, 10, 10, 6, 1.5, '#E8F3FF')}{dot(10, 24, 3.5, f('dark'))}{dot(22, 24, 3.5, f('dark'))}</>,
    kit: () => <>{rect(8, 1.5, 16, 29, 5.5, f('green'))}{rect(11.5, 5.5, 9, 12, 2.6, '#FFFFFF')}{line('M13.8 9.4h4.4', '#D93A34', 2)}{line('M13.8 13.4h4.4', '#D93A34', 2)}{dot(16, 23.4, 4, '#FFFFFF')}{dot(16, 23.4, 2.8, f('yellow'))}</>,
    fever: () => <>{rect(12, 2, 8, 20, 4, f('white'))}{rect(14.5, 9, 3, 14, 1.5, f('red'))}{dot(16, 24, 6, f('red'))}</>,
    cloud: () => <>{path('M9 25a7 7 0 0 1-.5-14A8.5 8.5 0 0 1 25 13a6 6 0 0 1-1 12z', f('blue'))}{line('M16 22v-7M12.5 18l3.5-3.5 3.5 3.5', '#fff', 2.2)}</>,
    globe: () => <>{dot(16, 16, 13, f('green'))}{line('M3.5 16h25M16 3.5c-7 7-7 18 0 25M16 3.5c7 7 7 18 0 25', '#F0FBEC', 1.6)}</>,
    pin: () => <>{path('M16 2a10 10 0 0 0-10 10c0 7 10 18 10 18s10-11 10-18A10 10 0 0 0 16 2z', f('red'))}{dot(16, 12, 4, '#fff')}</>,
    money: () => <>{rect(2, 8, 28, 17, 4, f('green'))}{dot(16, 16.5, 5, '#fff')}{dot(16, 16.5, 2, '#3B8B3A')}</>,
    mosque: () => <>{path('M7 15c0-6 5-7 9-11 4 4 9 5 9 11z', f('green'))}{rect(6, 15, 20, 14, 2, f('white'))}{path('M12 29v-6a4 4 0 0 1 8 0v6z', f('dark'))}</>,
    market: () => <>{rect(5, 13, 22, 16, 2, f('white'))}{path('M3 6h26l1 7a3.5 3.5 0 0 1-7 0 3.5 3.5 0 0 1-7 0 3.5 3.5 0 0 1-7 0 3.5 3.5 0 0 1-7 0z', f('yellow'))}{rect(12, 19, 8, 10, 1.5, f('blue'))}</>,
    person: () => <>{dot(16, 10, 6, f('skin'))}{path('M4 29c0-7 5-11 12-11s12 4 12 11z', f('blue'))}</>,
    help: () => <>{dot(16, 16, 13, f('yellow'))}{line('M12.5 12.5a3.5 3.5 0 1 1 5 3.2c-1.5 .7-1.5 1.5-1.5 2.8', '#2B2E2D', 2.3)}{dot(16, 23, 1.5, '#2B2E2D')}</>,
    alert: () => <>{path('M16 3l14 25H2z', f('red'))}{line('M16 12v7', '#fff', 2.6)}{dot(16, 23.5, 1.6, '#fff')}</>,
    chart: () => <>{rect(4, 17, 6, 12, 2, f('yellow'))}{rect(13, 10, 6, 19, 2, f('green'))}{rect(22, 4, 6, 25, 2, f('blue'))}</>,
    mic: () => <>{line('M7 15a9 9 0 0 0 18 0M16 24v5M11 29h10', '#4B5653', 2.4)}{rect(11, 2, 10, 19, 5, f('violet'))}{line('M14 8h4M14 12h4', '#EDE7FF', 1.8)}</>,
    message: () => <>{path('M7 5h18a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H15l-7 6v-6H7a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z', f('green'))}{line('M9 11h14M9 16h9', '#fff', 2.2)}</>,
    moon: () => <>{path('M20 3A13.5 13.5 0 1 0 29 20 11 11 0 0 1 20 3z', f('violet'))}{dot(25, 8, 1.6, '#EE9A1B')}{dot(28, 13, 1, '#EE9A1B')}</>,
    lungs: () => <>{line('M16 3v9M16 11l-4 4M16 11l4 4', '#4B5650', 2.6)}{path('M12.5 10C7 11 3 18 3 25c0 3 2 4 4.5 3.5 4-.7 6.5-2 6.5-5V12c0-1.3-.5-2.2-1.5-2z', f('organ'))}{path('M19.5 10C25 11 29 18 29 25c0 3-2 4-4.5 3.5-4-.7-6.5-2-6.5-5V12c0-1.3.5-2.2 1.5-2z', f('organ'))}</>,
    dizzy: () => <>{dot(14, 19, 11.3, f('skin'))}{dot(10, 17.5, 1.7, '#2A1A10')}{dot(17.6, 17.5, 1.7, '#2A1A10')}{line('M7.6 14.8l3.6-1.7M16 11.9l3.8 1.2', '#2A1A10', 1.7)}{line('M9.6 24.6c1.3-1.6 2.7-1.6 4 0s2.7 1.6 4 0', '#2A1A10', 1.8)}{line('M23.4 5.4a3 3 0 1 1 4.2 2.8c-1 .6-1.3 1.2-1.3 2.2', '#6A4BC7', 2.5)}{dot(26.3, 14.2, 1.5, '#6A4BC7')}</>,
  };

  const drawing = shapes[name]();
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        {[...used].map((shade) => (
          <RadialGradient key={shade} id={`${id}-${shade}`} cx="30%" cy="16%" r="98%">
            <Stop offset="0" stopColor={palette[shade][0]} />
            <Stop offset="0.45" stopColor={palette[shade][1]} />
            <Stop offset="1" stopColor={palette[shade][2]} />
          </RadialGradient>
        ))}
      </Defs>
      <Ellipse cx={16} cy={30.6} rx={10} ry={1.3} fill="#17211C" fillOpacity={0.1} />
      <G>{drawing}</G>
    </Svg>
  );
}

/** Simple line icons, used on buttons. */
const LINES = {
  back: 'M15 5l-7 7 7 7',
  go: 'M9 5l7 7-7 7',
  queue: 'M4 11l8-7 8 7v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M9 15c2 1.7 4 1.7 6 0',
  follow: 'M4 12a8 8 0 1 0 2.5-5.8 M4 4v4h4 M12 8v4.5l3 1.5',
  day: 'M5 20v-7 M12 20V4 M19 20v-10',
  scan: 'M4 8V6a2 2 0 0 1 2-2h2 M16 4h2a2 2 0 0 1 2 2v2 M20 16v2a2 2 0 0 1-2 2h-2 M8 20H6a2 2 0 0 1-2-2v-2 M7 12h10',
  gear: 'M4 7h9 M17 7h3 M4 17h3 M11 17h9 M15 5v4 M9 15v4',
  play: 'M8 5l11 7-11 7z',
  stop: 'M7 7h10v10H7z',
  check: 'M5 12.5l4.5 4.5L19 7',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M16 16l4 4',
  call: 'M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z',
  del: 'M9 6h11v12H9l-6-6z M12 10l4 4 M16 10l-4 4',
  close: 'M6 6l12 12 M18 6L6 18',
  bell: 'M12 4a5.5 5.5 0 0 0-5.5 5.5V13L5 16.5h14L17.5 13V9.5A5.5 5.5 0 0 0 12 4z M10 19.5c1 1 3 1 4 0',
  mic: 'M12 4a3 3 0 0 0-3 3v4a3 3 0 0 0 6 0V7a3 3 0 0 0-3-3z M6 11a6 6 0 0 0 12 0 M12 17v3',
  bin: 'M5 7h14 M9 7V4.5h6V7 M7 7l1 13h8l1-13',
  finger: 'M7 18c-1-2-1.5-4-1.5-6.5a6.5 6.5 0 0 1 13 0c0 2.5 0 4-.5 6 M9 12a3 3 0 0 1 6 0c0 3 0 5-1 7.5 M12 12c0 3-.2 5-1 7.5',
  eye: 'M3 12c2.5-4 5.5-6 9-6s6.5 2 9 6c-2.5 4-5.5 6-9 6s-6.5-2-9-6z M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  sync: 'M5 12a7 7 0 0 1 12-5l2 2 M19 5v4h-4 M19 12a7 7 0 0 1-12 5l-2-2 M5 19v-4h4',
  plus: 'M12 5v14 M5 12h14',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  home: 'M4 11l8-7 8 7v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M10 20v-5h4v5',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M5 20c.6-3.7 3.2-5.5 7-5.5s6.4 1.8 7 5.5',
  ask: 'M9 9.3a3 3 0 1 1 4.4 2.7c-1 .6-1.4 1.2-1.4 2.4 M12 18v.01',
  clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M12 8v4.5l3 1.5',
  info: 'M12 11.5V17 M12 7.5v.01',
  mark: 'M12 6.5V13 M12 17v.01',
  down: 'M5 9l7 7 7-7',
  volume: 'M4 10v4h3.5L12 18V6L7.5 10z M15.5 9a4 4 0 0 1 0 6 M18 6.5a8 8 0 0 1 0 11',
} as const;
export type LineName = keyof typeof LINES;

export function Line({ name, size = 22, color, width = 2 }: { name: LineName; size?: number; color: string; width?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={LINES[name]} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
