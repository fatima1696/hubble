import React from 'react';
// Simple Hubble: silver barrel along x, open aperture door at +x, gold aft shroud, two solar panels, antenna.
export const Hubble: React.FC<{ scale?: number; position?: [number, number, number]; rotation?: [number, number, number]; door?: number }> = ({ scale = 1, position = [0, 0, 0], rotation = [0, 0, 0], door = 1 }) => (
  <group scale={[scale, scale, scale]} position={position} rotation={rotation}>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.5, 0.5, 3.2, 28]} /><meshStandardMaterial color="#c9ccd4" metalness={0.45} roughness={0.4} /></mesh>
    <mesh position={[2.0, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.56, 0.56, 1.2, 28, 1, true]} /><meshStandardMaterial color="#e4e6ec" metalness={0.3} roughness={0.5} side={2} /></mesh>
    <mesh position={[2.62, 0.56 * door, 0]} rotation={[0, 0, door * 1.2]}><boxGeometry args={[0.04, 0.62, 1.0]} /><meshStandardMaterial color="#e4e6ec" /></mesh>
    <mesh position={[-1.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.72, 0.72, 1.3, 28]} /><meshStandardMaterial color="#c9a24a" metalness={0.5} roughness={0.35} /></mesh>
    {[-1, 1].map((s) => (<mesh key={s} position={[-0.5, 0, s * 2.1]}><boxGeometry args={[1.5, 0.03, 2.8]} /><meshStandardMaterial color="#1d3a7a" emissive="#12254f" emissiveIntensity={0.5} metalness={0.3} roughness={0.4} /></mesh>))}
    <mesh position={[-1.2, 0.8, 0]}><cylinderGeometry args={[0.02, 0.02, 0.9, 6]} /><meshStandardMaterial color="#aaaaaa" /></mesh>
    <mesh position={[-1.2, 1.28, 0]}><sphereGeometry args={[0.16, 14, 10, 0, 6.283, 0, 1.4]} /><meshStandardMaterial color="#dddddd" side={2} /></mesh>
  </group>
);
