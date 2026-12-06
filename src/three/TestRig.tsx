import React from 'react';
import { Mirror } from './Mirror';
import { Beam } from './Beam';
import { lensX, LENS_OFFSET_MM } from '../lib/optics';
import { ramp } from '../lib/motion';

// Main rig: mirror facing up, a tall frame, and a measuring tube (null corrector) with three lenses; the middle one is the part that sits 1 mm out.
// Inset (placed at X, drawn at 1 unit = 1 mm): the lens at its true position next to the ghost of where it should be.
export const TestRig: React.FC<{ t: number; moveAt: number; inset: [number, number, number] }> = ({ t, moveAt, inset }) => {
  const x = lensX(t, moveAt), beamOn = ramp(t, 0.8, 1.3);
  return (
    <group>
      <mesh position={[0, -0.6, 0]}><boxGeometry args={[6, 0.2, 4]} /><meshStandardMaterial color="#2a2622" roughness={0.8} /></mesh>
      <Mirror tilt={-Math.PI / 2} scale={0.8} position={[0, 0.15, 0]} />
      {[-1.4, 1.4].map((px) => (<mesh key={px} position={[px, 2.2, -0.6]}><cylinderGeometry args={[0.05, 0.05, 5.6, 8]} /><meshStandardMaterial color="#6b6258" metalness={0.5} roughness={0.5} /></mesh>))}
      <mesh position={[0, 4.6, -0.6]}><boxGeometry args={[3.0, 0.1, 0.1]} /><meshStandardMaterial color="#6b6258" metalness={0.5} /></mesh>
      <mesh position={[0, 3.7, -0.2]}><cylinderGeometry args={[0.26, 0.26, 1.6, 24, 1, true]} /><meshStandardMaterial color="#cfd6df" transparent opacity={0.28} side={2} /></mesh>
      {[3.2, 3.7, 4.2].map((y, i) => (<mesh key={y} position={[0, y, -0.2]}><cylinderGeometry args={[0.2, 0.2, 0.04, 24]} /><meshStandardMaterial color={i === 1 ? '#ffb84d' : '#9fd6ff'} emissive={i === 1 ? '#ff9d1a' : '#2a5a80'} emissiveIntensity={i === 1 ? 0.9 : 0.4} transparent opacity={0.85} /></mesh>))}
      <Beam a={[0, 2.9]} b={[0.85, 0.3]} r={0.012} color="#7dffb0" opacity={beamOn} additive />
      <Beam a={[0.85, 0.3]} b={[0.3, 2.9]} r={0.012} color="#7dffb0" opacity={beamOn * 0.7} additive />
      <group position={inset}>
        {[-1.3, 1.3].map((y) => (<mesh key={y} position={[0.5, y, 0]}><boxGeometry args={[4.4, 0.08, 0.5]} /><meshStandardMaterial color="#9aa3ad" metalness={0.6} roughness={0.4} /></mesh>))}
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[1.1, 1.1, 0.3, 28]} /><meshBasicMaterial color="#9fd6ff" wireframe transparent opacity={0.6} /></mesh>
        <mesh position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[1.1, 1.1, 0.3, 28]} /><meshStandardMaterial color="#ffb84d" emissive="#ff9d1a" emissiveIntensity={0.7} transparent opacity={0.85} /></mesh>
        {[-1, 0, 1, 2].map((k) => (<mesh key={k} position={[k * LENS_OFFSET_MM, -1.8, 0]}><boxGeometry args={[0.03, k === 0 || k === 1 ? 0.3 : 0.18, 0.03]} /><meshBasicMaterial color="#fff6c8" /></mesh>))}
        <Beam a={[-1, -1.8]} b={[2, -1.8]} r={0.015} color="#fff6c8" />
        <Beam a={[0, 1.7]} b={[x, 1.7]} r={0.03} color="#fff6c8" opacity={ramp(t, moveAt, moveAt + 0.6)} />
      </group>
    </group>
  );
};
