import React from 'react';
import { overshoot, ramp, lerp } from '../lib/motion';
import { RV, F, sag, rayAt, rayHeights, rayHitTime } from '../lib/optics';
import { haloRadius } from '../lib/stars';
import { RAYS } from '../events/hubbleEvents';

const INK = '#e8fbff', TEAL = '#5ad6c4', AMBER = '#ffb84d', DIM = '#7aa7ad';
const px = (x: number) => 360 + x * 95, py = (y: number) => 1010 - y * 125;
// Flat 2D. First half: "a pair of glasses" slides over a blurry star and it sharpens. Second half: rays from the flawed mirror, then the corrective optics bend them back to one point.
export const CorrectionDiagram: React.FC<{ t: number; m2: number; glassesAt: number; lockAt: number }> = ({ t, m2, glassesAt, lockAt }) => {
  const g = ramp(t, glassesAt - 0.8, glassesAt), blur = 1 - ramp(t, glassesAt, glassesAt + 0.6), half1 = 1 - ramp(t, m2 - 0.3, m2), half2 = ramp(t, m2, m2 + 0.3);
  const corr = ramp(t, lockAt - 1.2, lockAt), rs = m2 + 0.4;
  return (
    <svg width="720" height="1280" viewBox="0 0 720 1280" style={{ position: 'absolute', inset: 0 }} fontFamily="Jost, Inter, sans-serif">
      <g opacity={half1}>
        <circle cx="360" cy="560" r={haloRadius(0.9, blur) * 3.2} fill={AMBER} opacity="0.25" /><circle cx="360" cy="560" r={haloRadius(0.9, blur) * 1.6} fill={AMBER} opacity="0.35" /><circle cx="360" cy="560" r="9" fill="#fff" />
        <g transform={`translate(${lerp(560, 0, g)} 0)`} opacity={g}>
          <circle cx="285" cy="560" r="68" fill="none" stroke={INK} strokeWidth="9" /><circle cx="435" cy="560" r="68" fill="none" stroke={INK} strokeWidth="9" />
          <path d="M353 552 Q360 540 367 552" fill="none" stroke={INK} strokeWidth="9" /><line x1="217" y1="552" x2="150" y2="530" stroke={INK} strokeWidth="9" /><line x1="503" y1="552" x2="570" y2="530" stroke={INK} strokeWidth="9" />
        </g>
        <text x="360" y="780" textAnchor="middle" fontSize="40" fontWeight="700" fill={INK} opacity={ramp(t, glassesAt - 0.4, glassesAt + 0.3)}>a pair of glasses</text>
      </g>
      <g opacity={half2}>
        <path d={Array.from({ length: 41 }, (_, i) => { const x = (i / 40) * 2 * RV - RV; return `${i ? 'L' : 'M'}${px(x)},${py(sag(x))}`; }).join(' ')} fill="none" stroke={INK} strokeWidth="6" />
        {rayHeights(RAYS).map((h, j) => { const r = rayAt(h, 1, corr), a = ramp(t, rayHitTime(j, rs, 0.15) - 0.2, rayHitTime(j, rs, 0.15)); return (<g key={j} opacity={a} stroke={TEAL} strokeWidth="2.5"><line x1={px(r.x)} y1={py(r.top)} x2={px(r.hit[0])} y2={py(r.hit[1])} /><line x1={px(r.hit[0])} y1={py(r.hit[1])} x2={px(r.end[0])} y2={py(r.end[1])} /></g>); })}
        <g opacity={ramp(t, m2 + 1.2, m2 + 1.8)}><path d={`M${px(-0.55)},${py(F * 0.55)} Q${px(0)},${py(F * 0.55 - 0.45 * (1 - corr * 1.3))} ${px(0.55)},${py(F * 0.55)}`} fill="none" stroke={AMBER} strokeWidth="8" /><text x={px(0.8)} y={py(F * 0.55) + 8} fontSize="30" fill={AMBER} fontWeight="700">new optics</text></g>
        <circle cx={px(0)} cy={py(F)} r={6 + 10 * (1 - corr)} fill="#fff" opacity={ramp(t, m2 + 1.6, m2 + 2.2)} />
        <text x="360" y="215" textAnchor="middle" fontSize="38" fontWeight="700" fill={INK}>{corr < 0.5 ? 'rays from the flawed mirror' : 'bent back the opposite way'}</text>
      </g>
    </svg>
  );
};
