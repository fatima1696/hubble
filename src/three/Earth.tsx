import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { rand } from '../lib/rng';

export const Earth: React.FC<{ position: [number, number, number]; radius: number; spin?: number }> = ({ position, radius, spin = 0 }) => (
  <group position={position}>
    <mesh rotation={[0, spin, 0]}><sphereGeometry args={[radius, 64, 48]} /><meshStandardMaterial color="#1f5ca8" emissive="#0a2a58" emissiveIntensity={0.5} roughness={0.8} /></mesh>
    {[[0.3, 0.2, 0.9, 0.12], [-0.5, 0.35, 0.8, 0.1], [0.1, -0.3, 0.95, 0.14], [0.6, -0.1, 0.8, 0.09]].map((c, i) => (
      <mesh key={i} position={[c[0] * radius * 1.0, c[1] * radius * 1.0, c[2] * radius * 0.5]} scale={[1, 0.6, 0.2]}><sphereGeometry args={[radius * c[3] * 2, 12, 8]} /><meshStandardMaterial color="#e8f0ff" transparent opacity={0.35} /></mesh>
    ))}
    <mesh><sphereGeometry args={[radius * 1.035, 48, 32]} /><meshBasicMaterial color="#6ab4ff" transparent opacity={0.2} blending={2} depthWrite={false} side={1} /></mesh>
  </group>
);

export const Stars: React.FC<{ count?: number; seed?: string }> = ({ count = 260, seed = 'st' }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const d = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    for (let i = 0; i < count; i++) {
      const u = rand(`${seed}${i}u`) * 2 - 1, a = rand(`${seed}${i}a`) * 6.283, r = Math.sqrt(1 - u * u), R = 70;
      d.position.set(Math.cos(a) * r * R, u * R, Math.sin(a) * r * R - 10); d.scale.setScalar(0.12 + 0.2 * rand(`${seed}${i}s`)); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (<instancedMesh ref={ref} args={[undefined, undefined, count]}><sphereGeometry args={[1, 5, 5]} /><meshBasicMaterial color="#ffffff" /></instancedMesh>);
};
