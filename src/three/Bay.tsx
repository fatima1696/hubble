import React from 'react';
import { Hubble } from './Hubble';
import { Beam } from './Beam';
import { costarPos, HAND } from '../lib/servicing';
import { idleBob } from '../lib/motion';

const Astronaut: React.FC<{ position: [number, number, number]; t: number; work?: number; seed?: number }> = ({ position, t, work = 0, seed = 0 }) => (
  <group position={[position[0], position[1] + idleBob(t, 0.06, 0.5, seed), position[2]]} rotation={[0, 0.4 * Math.sin(t * 0.3 + seed), 0.08 * Math.sin(t * 0.4 + seed)]}>
    <mesh><capsuleGeometry args={[0.2, 0.45, 6, 12]} /><meshStandardMaterial color="#f2f2f2" roughness={0.6} /></mesh>
    <mesh position={[0, 0.5, 0]}><sphereGeometry args={[0.18, 16, 16]} /><meshStandardMaterial color="#f2f2f2" /></mesh>
    <mesh position={[0.06, 0.5, 0.1]} scale={[1, 0.85, 0.7]}><sphereGeometry args={[0.15, 14, 14]} /><meshStandardMaterial color="#c9a24a" metalness={0.8} roughness={0.15} /></mesh>
    <mesh position={[-0.2, 0.05, 0]}><boxGeometry args={[0.18, 0.5, 0.3]} /><meshStandardMaterial color="#d8d8d8" /></mesh>
    {[-1, 1].map((s) => (<mesh key={s} position={[0.28 * s, 0.1, 0.12]} rotation={[0.9 + work * 0.5 * Math.sin(t * 9 + s), 0, s * 0.3]}><capsuleGeometry args={[0.07, 0.4, 4, 8]} /><meshStandardMaterial color="#eeeeee" /></mesh>))}
  </group>
);

// Shuttle cargo bay with Hubble clamped in it, two astronauts, and the corrective-optics box (COSTAR) travelling to the instrument bay.
export const Bay: React.FC<{ t: number; m2: number; m3: number }> = ({ t, m2, m3 }) => {
  const box = costarPos(t, m3), carried = t < m3 + 0.4;
  return (
    <group>
      <mesh position={[0, 0, 0]}><boxGeometry args={[9, 0.2, 3.6]} /><meshStandardMaterial color="#8d9099" metalness={0.4} roughness={0.5} /></mesh>
      {[-1.8, 1.8].map((z) => (<mesh key={z} position={[0, 0.45, z]}><boxGeometry args={[9, 0.7, 0.12]} /><meshStandardMaterial color="#b8bcc6" metalness={0.3} roughness={0.5} /></mesh>))}
      <Hubble scale={0.9} position={[0, 1.2, 0]} door={1} />
      <Astronaut position={[HAND[0] - 0.4, HAND[1] - 0.2, HAND[2] + 0.4]} t={t} seed={0} work={t > m2 ? 1 : 0} />
      <Astronaut position={[1.9, 1.7, 1.5]} t={t} seed={2} work={t > m2 ? 1 : 0} />
      <mesh position={[box[0], box[1] + (carried ? idleBob(t, 0.03, 0.8) : 0), box[2]]}><boxGeometry args={[0.5, 0.7, 0.4]} /><meshStandardMaterial color="#e8b84a" metalness={0.7} roughness={0.25} emissive="#7a5a10" emissiveIntensity={0.4} /></mesh>
      <Beam a={[HAND[0] - 0.3, HAND[1] - 0.3]} b={[-3.6, 0.3]} r={0.01} color="#ff8a3d" z={1.4} />
    </group>
  );
};
