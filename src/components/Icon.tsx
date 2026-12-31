import Alert from '@hugeicons/core-free-icons/Alert02Icon';
import AlertCircle from '@hugeicons/core-free-icons/AlertCircleIcon';
import Analytics from '@hugeicons/core-free-icons/Analytics01Icon';
import ArrowDown from '@hugeicons/core-free-icons/ArrowDown01Icon';
import ArrowLeft from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowLeftLong from '@hugeicons/core-free-icons/ArrowLeft02Icon';
import ArrowRight from '@hugeicons/core-free-icons/ArrowRight01Icon';
import ArrowRightLong from '@hugeicons/core-free-icons/ArrowRight02Icon';
import Battery from '@hugeicons/core-free-icons/BatteryFullIcon';
import Bus from '@hugeicons/core-free-icons/Bus01Icon';
import Calendar from '@hugeicons/core-free-icons/Calendar03Icon';
import CalendarBack from '@hugeicons/core-free-icons/CalendarCheckIn01Icon';
import Call from '@hugeicons/core-free-icons/Call02Icon';
import Cancel from '@hugeicons/core-free-icons/Cancel01Icon';
import Cardiogram from '@hugeicons/core-free-icons/Cardiogram01Icon';
import CheckList from '@hugeicons/core-free-icons/CheckListIcon';
import CheckCircle from '@hugeicons/core-free-icons/CheckmarkCircle02Icon';
import Clock from '@hugeicons/core-free-icons/Clock01Icon';
import Cloud from '@hugeicons/core-free-icons/CloudUploadIcon';
import Bin from '@hugeicons/core-free-icons/Delete02Icon';
import Droplet from '@hugeicons/core-free-icons/DropletIcon';
import Fingerprint from '@hugeicons/core-free-icons/FingerPrintIcon';
import Globe from '@hugeicons/core-free-icons/Globe02Icon';
import HeartPulse from '@hugeicons/core-free-icons/HeartPulseIcon';
import Help from '@hugeicons/core-free-icons/HelpCircleIcon';
import Home from '@hugeicons/core-free-icons/Home03Icon';
import Hospital from '@hugeicons/core-free-icons/Hospital02Icon';
import IdentityCard from '@hugeicons/core-free-icons/IdentityCardIcon';
import Information from '@hugeicons/core-free-icons/InformationCircleIcon';
import Kidneys from '@hugeicons/core-free-icons/KidneysIcon';
import Labs from '@hugeicons/core-free-icons/LabsIcon';
import Location from '@hugeicons/core-free-icons/Location01Icon';
import Lungs from '@hugeicons/core-free-icons/LungsIcon';
import Message from '@hugeicons/core-free-icons/Message01Icon';
import Mic from '@hugeicons/core-free-icons/Mic01Icon';
import Money from '@hugeicons/core-free-icons/Money03Icon';
import Moon from '@hugeicons/core-free-icons/Moon02Icon';
import Mosque from '@hugeicons/core-free-icons/Mosque01Icon';
import Notification from '@hugeicons/core-free-icons/Notification01Icon';
import Play from '@hugeicons/core-free-icons/PlayIcon';
import Plus from '@hugeicons/core-free-icons/PlusSignIcon';
import QrCodeScan from '@hugeicons/core-free-icons/QrCodeScanIcon';
import Lock from '@hugeicons/core-free-icons/LockPasswordIcon';
import Refresh from '@hugeicons/core-free-icons/Refresh03Icon';
import Dizzy from '@hugeicons/core-free-icons/SadDizzyIcon';
import Search from '@hugeicons/core-free-icons/Search01Icon';
import Security from '@hugeicons/core-free-icons/SecurityCheckIcon';
import Settings from '@hugeicons/core-free-icons/Settings01Icon';
import SmartPhone from '@hugeicons/core-free-icons/SmartPhone01Icon';
import Stethoscope from '@hugeicons/core-free-icons/Stethoscope02Icon';
import Stop from '@hugeicons/core-free-icons/StopIcon';
import Store from '@hugeicons/core-free-icons/Store01Icon';
import Thermometer from '@hugeicons/core-free-icons/TemperatureIcon';
import TestTube from '@hugeicons/core-free-icons/TestTube02Icon';
import Tick from '@hugeicons/core-free-icons/Tick02Icon';
import User from '@hugeicons/core-free-icons/UserIcon';
import UserAdd from '@hugeicons/core-free-icons/UserAdd01Icon';
import UserGroup from '@hugeicons/core-free-icons/UserGroupIcon';
import UserMultiple from '@hugeicons/core-free-icons/UserMultiple02Icon';
import UserShield from '@hugeicons/core-free-icons/UserShield01Icon';
import View from '@hugeicons/core-free-icons/ViewIcon';
import ViewOff from '@hugeicons/core-free-icons/ViewOffSlashIcon';
import VolumeHigh from '@hugeicons/core-free-icons/VolumeHighIcon';
import WifiOff from '@hugeicons/core-free-icons/WifiOff01Icon';
import { createElement, type ComponentType } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../theme';

/** All icons come from Hugeicons (free set, MIT licence). Add one here and use its short name on the screens. */
const ICONS = {
  // Moving around
  back: ArrowLeft, go: ArrowRight, down: ArrowDown, arrow: ArrowRightLong, del: ArrowLeftLong, close: Cancel,
  queue: UserMultiple, follow: CalendarBack, chart: Analytics, scan: QrCodeScan, bell: Notification, gear: Settings,
  // Doing something
  check: Tick, plus: Plus, search: Search, call: Call, play: Play, stop: Stop, mic: Mic, bin: Bin, sync: Refresh, eye: View, eyeOff: ViewOff, finger: Fingerprint,
  // Telling something
  info: Information, help: Help, alert: Alert, alertCircle: AlertCircle, checkCircle: CheckCircle, rules: CheckList, shield: Security, clock: Clock, calendar: Calendar, message: Message, sound: VolumeHigh, lock: Lock, offline: WifiOff,
  // Health
  cuff: Cardiogram, cup: Labs, kit: TestTube, drop: Droplet, kidney: Kidneys, heart: HeartPulse, lungs: Lungs, fever: Thermometer, dizzy: Dizzy, hospital: Hospital,
  // People, places and things
  person: User, personAdd: UserAdd, worker: Stethoscope, supervisor: UserShield, family: UserGroup, home: Home, mosque: Mosque, market: Store, pin: Location, bus: Bus, money: Money, card: IdentityCard, phone: SmartPhone, battery: Battery, cloud: Cloud, globe: Globe, moon: Moon,
} as const;
export type IconName = keyof typeof ICONS;

/** The only sizes in use, each with the width of its line in pixels. Small icons get a line that is a little finer. */
const STROKE = { 14: 1.6, 16: 1.6, 20: 1.75, 24: 1.9, 32: 2.2, 40: 2.6 } as const;
export type IconSize = keyof typeof STROKE;

const SHAPES = { path: Path, circle: Circle } as unknown as Record<string, ComponentType<Record<string, unknown>>>;

export function Icon({ name, size = 24, color = colors.ink, solid }: { name: IconName; size?: IconSize; color?: string; /** Filled, for play and stop. */ solid?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {ICONS[name].map(([shape, { key, ...rest }], i) =>
        createElement(SHAPES[shape], { ...rest, key: key ?? i, stroke: color, strokeWidth: (STROKE[size] * 24) / size, ...(solid ? { fill: color } : null) }),
      )}
    </Svg>
  );
}
