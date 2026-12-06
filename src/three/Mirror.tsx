import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Beam } from './Beam';
import { MIRROR_W_M, PERSON_H_M } from '../lib/optics';

const R = MIRROR_W_M / 2, FL = 2.2;
// The 2.4 m primary mirror (dished disc) next to a 1.8 m person, with a dimension line across the diameter.
export const Mirror: React.FC<{ tilt?: number; scale?: number; dim?: number; position?: [number, number, number]; withPerson?: boolean }> = ({ tilt = -1.15, scale = 1, dim = 0, position = [0, 0, 0], withPerson = false }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) { const r = (i / 24) * R; pts.push(new THREE.Vector2(r, (r * r) / (4 * FL))); }
    pts.push(new THREE.Vector2(R, -0.22)); pts.push(new THREE.Vector2(0, -0.22));
    return new THREE.LatheGeometry(pts, 72);
  }, []);
  return (
    <group position={position} scale={[scale, scale, scale]}>
      <group rotation={[tilt, 0, 0]}>
        <mesh geometry={geo}><meshStandardMaterial color="#d3dce8" metalness={0.75} roughness={0.14} side={2} /></mesh>
      </group>
      {dim > 0 && (<group position={[0, -R * 1.0 - 0.28, 0.3]}><Beam a={[-R * dim, 0]} b={[R * dim, 0]} r={0.015} color="#fff6c8" /><Beam a={[-R * dim, -0.1]} b={[-R * dim, 0.1]} r={0.015} color="#fff6c8" /><Beam a={[R * dim, -0.1]} b={[R * dim, 0.1]} r={0.015} color="#fff6c8" /></group>)}
      {withPerson && (
        <group position={[R + 0.9, -R * 1.0 + PERSON_H_M / 2 - 0.1, 0.1]}>
          <mesh position={[0, -0.2, 0]}><capsuleGeometry args={[0.2, PERSON_H_M - 0.8, 6, 12]} /><meshStandardMaterial color="#3a4150" /></mesh>
          <mesh position={[0, PERSON_H_M / 2 - 0.2, 0]}><sphereGeometry args={[0.17, 16, 16]} /><meshStandardMaterial color="#d8b89a" /></mesh>
        </group>
      )}
    </group>
  );
};
