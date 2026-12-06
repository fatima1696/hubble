import React from 'react';
import { stars, galaxy, haloRadius, CORE_PX } from '../lib/stars';
import { clamp01 } from '../lib/motion';

const W = 600, H = 760, X0 = 60, Y0 = 250;
const STARS = stars('sky', 70), GAL = galaxy(400);
// A photo of the sky, drawn from the same functions as the sound: stars with halos (blur 1 = flawed mirror, 0 = corrected).
// `scan` reveals the image line by line (data arriving); `galaxy` fades in a spiral galaxy at the centre.
export const StarImage: React.FC<{ blur: number; scan: number; galaxyOn?: number; label: string; ring?: number }> = ({ blur, scan, galaxyOn = 0, label, ring = 0 }) => (
  <svg width="720" height="1280" viewBox="0 0 720 1280" style={{ position: 'absolute', inset: 0 }} fontFamily="Jost, Inter, sans-serif">
    <defs>
      <radialGradient id="halo"><stop offset="0" stopColor="#fff7dc" stopOpacity="0.9" /><stop offset="0.25" stopColor="#ffe9a8" stopOpacity="0.4" /><stop offset="1" stopColor="#ffe9a8" stopOpacity="0" /></radialGradient>
      <clipPath id="reveal"><rect x={X0} y={Y0} width={W} height={H * clamp01(scan)} /></clipPath>
    </defs>
    <rect x={X0 - 8} y={Y0 - 8} width={W + 16} height={H + 16} rx="6" fill="#0a0d16" stroke="#3a4560" strokeWidth="3" />
    <text x={X0} y={Y0 - 26} fontSize="34" fontWeight="700" fill="#cfd8ee" letterSpacing="3">{label}</text>
    <g clipPath="url(#reveal)">
      <rect x={X0} y={Y0} width={W} height={H} fill="#03050b" />
      {STARS.map((s, i) => { const cx = X0 + s.x * W, cy = Y0 + s.y * H, hr = haloRadius(s.m, blur); return (<g key={i}><circle cx={cx} cy={cy} r={hr} fill="url(#halo)" opacity={0.35 + 0.5 * s.m} /><circle cx={cx} cy={cy} r={CORE_PX * (0.6 + s.m)} fill="#ffffff" /></g>); })}
      {galaxyOn > 0 && GAL.map((p, i) => (<circle key={i} cx={X0 + W / 2 + p.x * 230} cy={Y0 + H / 2 + p.y * 230} r={1.3 + blur * 6} fill={p.b > 0.6 ? '#bcd0ff' : '#ffd9a0'} opacity={galaxyOn * p.b * (0.9 - 0.5 * blur)} />))}
      {galaxyOn > 0 && <ellipse cx={X0 + W / 2} cy={Y0 + H / 2} rx={30 + blur * 40} ry={22 + blur * 30} fill="#fff4d6" opacity={galaxyOn * 0.5} />}
    </g>
    {scan > 0 && scan < 1 && <line x1={X0} x2={X0 + W} y1={Y0 + H * scan} y2={Y0 + H * scan} stroke="#7dffb0" strokeWidth="3" opacity="0.8" />}
    {ring > 0 && <circle cx={X0 + STARS[3].x * W} cy={Y0 + STARS[3].y * H} r={26 + 30 * ring} fill="none" stroke="#ff6b6b" strokeWidth="4" opacity={1 - ring} />}
  </svg>
);
