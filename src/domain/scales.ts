/** The parts of a result scale. They come from the screening limits, so a drawing can never disagree with the rules. */
import { LIMITS } from './rules';

export type ZoneTone = 'green' | 'amber' | 'red';

export interface Zone {
  label: string;
  tone: ZoneTone;
  from: number;
  /** The first number of the next zone. */
  to: number;
}

export const SCALES = {
  top: [
    { label: 'No action', tone: 'green', from: 80, to: LIMITS.bpRaised.systolic },
    { label: 'Raised', tone: 'amber', from: LIMITS.bpRaised.systolic, to: LIMITS.bpVeryHigh.systolic },
    { label: 'Very high', tone: 'red', from: LIMITS.bpVeryHigh.systolic, to: 220 },
  ],
  bottom: [
    { label: 'No action', tone: 'green', from: 50, to: LIMITS.bpRaised.diastolic },
    { label: 'Raised', tone: 'amber', from: LIMITS.bpRaised.diastolic, to: LIMITS.bpVeryHigh.diastolic },
    { label: 'Very high', tone: 'red', from: LIMITS.bpVeryHigh.diastolic, to: 140 },
  ],
  urine: [
    { label: 'No action', tone: 'green', from: 0, to: LIMITS.acrRaised },
    { label: 'Raised', tone: 'amber', from: LIMITS.acrRaised, to: LIMITS.acrVeryRaised },
    { label: 'Very raised', tone: 'red', from: LIMITS.acrVeryRaised, to: 140 },
  ],
} as const satisfies Record<string, readonly Zone[]>;

/** The zone a number is in. A number on a limit belongs to the higher zone, as in the rules. */
export const zoneOf = (zones: readonly Zone[], value: number): number => {
  const i = zones.findIndex((z) => value < z.to);
  return i === -1 ? zones.length - 1 : i;
};

/** Where to put the marker, from 0 to 1. Every zone has the same width, so small urine numbers stay readable. */
export function placeOn(zones: readonly Zone[], value: number): number {
  const i = zoneOf(zones, value);
  const { from, to } = zones[i];
  const inside = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return (i + inside) / zones.length;
}
