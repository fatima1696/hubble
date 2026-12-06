import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Beam } from './Beam';
import { RV, F, sag, flawDraw, rayAt, rayHeights, rayHitTime, blurRadius } from '../lib/optics';
import { clamp01, ramp } from '../lib/motion';
import { RAYS, RAY_STRIDE, raysStart } from '../events/hubbleEvents';

const profile = (f: (x: number) => number, key: string) => {
  const pts = Array.from({ length: 41 }, (_, i) => { const x = (i / 40) * 2 * RV - RV; return new THREE.Vector3(x, f(x), 0); });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.025, 6);
};
// Side section of the mirror. Rays appear one by one exactly at rayHitTime (the same time the sound uses).
export const RayScene: React.FC<{ t: number; ex: number }> = ({ t, ex }) => {
  const ideal = useMemo(() => profile((x) => sag(x), 'i'), []);
  const flawed = useMemo(() => profile((x) => sag(x) - flawDraw(x, ex), 'f'), [ex.toFixed(2)]);
  return (
    <group>
      <mesh geometry={ideal}><meshBasicMaterial color="#ffffff" transparent opacity={0.55} /></mesh>
      <mesh geometry={flawed}><meshBasicMaterial color="#ffb84d" /></mesh>
      {rayHeights(RAYS).map((h, j) => {
        const r = rayAt(h, ex, 0), th = rayHitTime(j, raysStart, RAY_STRIDE), a = clamp01((t - th + 0.2) / 0.2), b = clamp01((t - th) / 0.25);
        const mid: [number, number] = [r.hit[0] + (r.end[0] - r.hit[0]) * b, r.hit[1] + (r.end[1] - r.hit[1]) * b], top: [number, number] = [r.x, r.top];
        const inc: [number, number] = [r.x, r.top + (r.hit[1] - r.top) * a];
        return (<group key={j}><Beam a={top} b={inc} color="#6fe8ff" opacity={0.7} additive r={0.014} /><Beam a={r.hit} b={mid} color="#6fe8ff" opacity={a > 0 ? 0.9 : 0} additive r={0.014} /></group>);
      })}
      <mesh position={[0, F, 0]}><sphereGeometry args={[0.05, 12, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh position={[0, F, 0]} scale={[Math.max(0.001, blurRadius(ex) * ramp(t, raysStart + 1.5, raysStart + 2.5)), 0.001, 0.001]}><sphereGeometry args={[1, 16, 16]} /><meshBasicMaterial color="#ffb84d" transparent opacity={0.25} /></mesh>
    </group>
  );
};

// Soft halo of concentric discs around a star: radius from the aberration (ex), 0 = a sharp point.
export const Halo: React.FC<{ radius: number; position: [number, number, number] }> = ({ radius, position }) => (
  <group position={position}>
    {Array.from({ length: 9 }, (_, i) => { const r = 0.05 + (radius * Math.pow((i + 1) / 9, 1.4)); return (<mesh key={i} position={[0, 0, -i * 0.001]}><circleGeometry args={[r, 40]} /><meshBasicMaterial color="#fff2c8" transparent opacity={0.1} blending={2} depthWrite={false} /></mesh>); })}
    <mesh><circleGeometry args={[0.05, 20]} /><meshBasicMaterial color="#ffffff" /></mesh>
  </group>
);
