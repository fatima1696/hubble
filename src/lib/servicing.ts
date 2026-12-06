import { lerp, smooth } from './motion';
// Servicing mission: line 22 = suit work (ratchets), line 23 = the corrective optics (COSTAR box) slide in front of the instruments.
export const HAND: [number, number, number] = [-1.6, 1.0, 1.4];     // where an astronaut holds the box
export const BAY: [number, number, number] = [0.2, 1.1, 0.0];       // in front of the instruments
export const costarPos = (t: number, m3: number): [number, number, number] => {
  const u = smooth((t - (m3 + 0.4)) / 1.8);
  return [lerp(HAND[0], BAY[0], u), lerp(HAND[1], BAY[1], u) + 0.25 * Math.sin(Math.PI * u), lerp(HAND[2], BAY[2], u)];
};
export const ratchetTimes = (m2: number, m3: number) => Array.from({ length: Math.max(1, Math.min(9, Math.floor((m3 - m2 - 0.6) / 0.35))) }, (_, i) => m2 + 0.5 + i * 0.35);
export const dockTimes = (m3: number) => [m3 + 2.2, m3 + 2.45, m3 + 2.7];
