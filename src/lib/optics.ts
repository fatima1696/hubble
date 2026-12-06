import { clamp01, lerp } from './motion';
// ---- real numbers from the story ----
export const MIRROR_W_M = 2.4, PERSON_H_M = 1.8, ERROR_UM = 2, HAIR_UM = 100, LENS_OFFSET_MM = 1;
export const HAIR_RATIO = ERROR_UM / HAIR_UM;                       // 0.02 = one fiftieth
export const edgeDeviationUm = (xFrac: number) => ERROR_UM * Math.pow(Math.abs(xFrac), 4);   // spherical-aberration shape: zero at the centre, 2 um at the edge

// ---- drawing geometry (greatly exaggerated: the true error is ~2 millionths of the mirror size) ----
export const RV = 2, F = 2.5, K = 0.55;                              // drawn mirror radius, focal length, aberration strength
export const sag = (x: number) => (x * x) / (4 * F);                 // ideal parabolic surface
export const flawDraw = (x: number, ex: number) => ex * 0.18 * Math.pow(Math.abs(x) / RV, 4);   // visible edge deviation of the made mirror
// where a ray hitting the mirror at height fraction h (0 centre .. 1 edge) crosses the axis:
//   ex = how flawed the mirror is (0..1), corr = how much the corrective optics cancel it (0..1)
export const crossY = (h: number, ex: number, corr = 0) => F + K * ex * h * h * (1 - corr);
export const blurRadius = (ex: number, corr = 0) => Math.abs(crossY(1, ex, corr) - F) * ((RV) / F);   // spread of the edge rays at the ideal focal plane
export const rayHeights = (n: number) => Array.from({ length: n }, (_, i) => (i / (n - 1)) * 2 - 1);  // -1 .. 1
export type RaySeg = { x: number; top: number; hit: [number, number]; end: [number, number] };
export const rayAt = (h: number, ex: number, corr = 0, top = 5.2): RaySeg => {
  const x = h * RV, hit: [number, number] = [x, sag(x)], cy = crossY(Math.abs(h), ex, corr);
  const dx = 0 - x, dy = cy - hit[1], k = 1.25;                       // continue 25% past the axis crossing
  return { x, top, hit, end: [x + dx * k, hit[1] + dy * k] };
};
export const rayHitTime = (j: number, start: number, stride = 0.18) => start + j * stride;
export const SCAN_N = 24;
export const scanX = (i: number) => (i / (SCAN_N - 1)) * 2 - 1;      // measuring the edge profile, sample by sample
export const scanTime = (i: number, start: number, stride = 0.1) => start + i * stride;

// ---- the 1 mm part in the measuring tool (inset drawn at 1 unit = 1 mm: true scale at that zoom) ----
export const lensX = (t: number, moveAt: number) => lerp(0, LENS_OFFSET_MM, clamp01((t - moveAt) / 0.6));
