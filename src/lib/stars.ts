import { rand } from './rng';
import { lerp, ramp } from './motion';
// sky patch: stars with magnitudes; halo radius = sharp core + blur * spread (blur 1 = the flawed mirror, 0 = corrected)
export const stars = (seed: string, n: number) => Array.from({ length: n }, (_, i) => ({ x: rand(`${seed}${i}x`), y: rand(`${seed}${i}y`), m: 0.25 + 0.75 * Math.pow(rand(`${seed}${i}m`), 2) }));
export const CORE_PX = 2.2, HALO_PX = 30;
export const haloRadius = (m: number, blur: number) => CORE_PX * (0.6 + m) + blur * HALO_PX * (0.4 + m);
export const blurAt = (t: number, bloomAt: number, sharpenAt: number) => ramp(t, bloomAt, bloomAt + 0.9) * (1 - ramp(t, sharpenAt, sharpenAt + 1.4));
// two-armed spiral galaxy: dots along logarithmic arms
export const galaxy = (n: number) => Array.from({ length: n }, (_, i) => {
  const arm = i % 2, u = rand(`g${i}u`), r = 0.06 + 0.94 * Math.sqrt(u), th = arm * Math.PI + 3.4 * Math.log(1 + r * 4) + (rand(`g${i}t`) - 0.5) * (0.55 - 0.3 * r);
  return { x: Math.cos(th) * r, y: Math.sin(th) * r * 0.62, b: lerp(1, 0.25, r) * (0.6 + 0.4 * rand(`g${i}b`)) };
});
