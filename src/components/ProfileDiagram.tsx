import React from 'react';
import { overshoot, ramp } from '../lib/motion';
import { HAIR_RATIO, SCAN_N, scanX, scanTime, edgeDeviationUm } from '../lib/optics';
import { SCAN_START } from '../events/hubbleEvents';

const AMBER = '#ffb84d', WHITE = '#f3f6ff', DIM = '#7f93bd', CX = 360;
const sagPx = (u: number) => 190 * u * u;                       // u = -1..1 across the mirror
// Flat 2D: the mirror's cross-section (ideal vs made, greatly exaggerated), the measured deviation per sample, then the hair comparison to scale.
export const ProfileDiagram: React.FC<{ t: number; m2: number; m3: number }> = ({ t, m2, m3 }) => {
  const N = 41, ideal = Array.from({ length: N }, (_, i) => { const u = (i / (N - 1)) * 2 - 1; return `${i ? 'L' : 'M'}${CX + u * 260},${470 - sagPx(u)}`; }).join(' ');
  const made = Array.from({ length: N }, (_, i) => { const u = (i / (N - 1)) * 2 - 1; return `${i ? 'L' : 'M'}${CX + u * 260},${470 - sagPx(u) + 34 * Math.pow(Math.abs(u), 4)}`; }).join(' ');
  const err = overshoot(t, m2 + 0.1, 0.5), hair = ramp(t, m3 + 0.2, m3 + 1.0), HW = 500, hx = CX - HW / 2;
  return (
    <svg width="720" height="1280" viewBox="0 0 720 1280" style={{ position: 'absolute', inset: 0 }} fontFamily="Jost, Inter, sans-serif">
      <text x={CX} y="150" textAnchor="middle" fontSize="38" fontWeight="700" fill={WHITE}>Edge of the mirror, side view</text>
      <path d={ideal} fill="none" stroke={WHITE} strokeWidth="4" opacity="0.6" /><path d={made} fill="none" stroke={AMBER} strokeWidth="5" />
      <text x={CX + 250} y="515" fontSize="26" fill={DIM} textAnchor="end">greatly exaggerated</text>
      {Array.from({ length: SCAN_N }, (_, i) => { const u = scanX(i), shown = t >= scanTime(i, SCAN_START); const x = CX + u * 260; return shown ? (<g key={i}><line x1={x} y1="250" x2={x} y2={470 - sagPx(u) - 6} stroke="#7dffb0" strokeWidth="1.5" opacity="0.35" /><circle cx={x} cy={640 - edgeDeviationUm(u) * 38} r="6" fill="#7dffb0" /></g>) : null; })}
      <line x1={CX - 260} y1="645" x2={CX + 260} y2="645" stroke={DIM} strokeWidth="2" /><text x={CX - 260} y="690" fontSize="26" fill={DIM}>measured deviation (µm)</text>
      <g opacity={err} transform={`translate(${CX + 262} ${640 - 2 * 38}) scale(${err})`}><text x="14" y="0" fontSize="40" fontWeight="800" fill={AMBER}>2 µm</text></g>
      <g opacity={hair}>
        <text x={CX} y="790" textAnchor="middle" fontSize="32" fontWeight="700" fill={WHITE}>drawn to scale</text>
        <rect x={hx} y="820" width={HW * hair} height="34" rx="6" fill="#d8c3a5" /><text x={hx} y="890" fontSize="30" fill="#d8c3a5">human hair, about 100 µm</text>
        <rect x={hx} y="925" width={Math.max(2, HW * HAIR_RATIO) * hair} height="34" rx="3" fill={AMBER} /><text x={hx} y="995" fontSize="30" fill={AMBER}>the mirror error, about 2 µm = 1/50</text>
      </g>
    </svg>
  );
};
