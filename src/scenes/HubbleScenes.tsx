import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeStage } from '../three/ThreeStage';
import { Hubble } from '../three/Hubble';
import { Earth, Stars } from '../three/Earth';
import { Mirror } from '../three/Mirror';
import { TestRig } from '../three/TestRig';
import { RayScene, Halo } from '../three/RayScene';
import { Bay } from '../three/Bay';
import { Dust } from '../three/Particles';
import { Backdrop, GridBg, Vignette, Grain } from '../components/Layers';
import { StarImage } from '../components/StarImage';
import { ProfileDiagram } from '../components/ProfileDiagram';
import { CorrectionDiagram } from '../components/CorrectionDiagram';
import { Timeline } from '../components/Timeline';
import { ramp } from '../lib/motion';
import { mark } from '../lib/timing';
import { blurRadius } from '../lib/optics';
import type { CamKey3D } from '../lib/camera';
import type { SceneParams, SceneProps } from '../lib/types';
import { CAM0, glassesAt, lockAt, lensMoveAt, hookEvents, mirrorEvents, firstlightEvents, profileEvents, rigEvents, raysEvents, orbitfarEvents, correctionEvents, servicingEvents, resultsEvents, timelineEvents, closingEvents } from '../events/hubbleEvents';

const useT = (p: SceneParams) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps - p.lead; };   // negative during the crossfade lead-in
export const events = { hook: hookEvents, mirror: mirrorEvents, firstlight: firstlightEvents, profile: profileEvents, rig: rigEvents, rays: raysEvents, orbitfar: orbitfarEvents, correction: correctionEvents, servicing: servicingEvents, results: resultsEvents, timeline: timelineEvents, closing: closingEvents };
const SUN = '#fff4d8';

// 1. orbit exterior (lines 1-2)
export const HubbleHook: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 5.5);
  const keys: CamKey3D[] = [CAM0, { t: m2, pos: [3.2, 0.8, 4.2], look: [0.6, 0, 0], fov: 30 }, { t: params.length, pos: [-3, 1.2, 6], look: [0, 0, 0], fov: 32 }];
  return (
    <AbsoluteFill>
      <Backdrop css="radial-gradient(circle at 50% 40%, #0b1b3a, #01030a 80%)" />
      <ThreeStage keys={keys} t={t} drift={0.12} ambient={0.25} key1={0.4} point={{ pos: [10, 6, 6], color: SUN, intensity: 5 }}>
        <Stars /><Earth position={[0, -33, -8]} radius={30} spin={t * 0.02} /><Hubble rotation={[0, t * 0.12, 0]} />
      </ThreeStage>
      <Vignette /><Grain />
    </AbsoluteFill>
  );
};

// 2. the 2.4 m mirror next to a person (lines 3-5)
export const HubbleMirror: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 3), m3 = mark(params.marks, 3, 7);
  const keys: CamKey3D[] = [{ t: 0, pos: [2.8, 1.6, 5.2], look: [0.5, 0, 0], fov: 34 }, { t: m2, pos: [-1.8, 1.4, 3.8], look: [0, 0, 0], fov: 30 }, { t: m3, pos: [0.4, 2.2, 3.2], look: [0, 0, 0], fov: 28 }, { t: params.length, pos: [2.2, 1.0, 4.6], look: [0, 0, 0], fov: 32 }];
  return (
    <AbsoluteFill>
      <Backdrop css="radial-gradient(circle at 50% 45%, #3a2c1f, #0f0b08 80%)" />
      <ThreeStage keys={keys} t={t} drift={0.1} ambient={0.45} key1={0.8} point={{ pos: [-2 + 4 * ((t * 0.3) % 1), 2.5, 2.5], color: '#fff0d0', intensity: 4 }}>
        <Mirror withPerson dim={ramp(t, 0.6, 1.6)} />
        <mesh position={[0, -1.45, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 14]} /><meshStandardMaterial color="#8d887f" roughness={0.9} /></mesh>
        <Dust t={t} color="#ffe8c0" count={40} />
      </ThreeStage>
      <Vignette />
    </AbsoluteFill>
  );
};

// 3. the first images arrive, with halos (lines 6-8)
export const HubbleFirstLight: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 3), m3 = mark(params.marks, 3, 6);
  return (<AbsoluteFill><Backdrop css="#05070f" /><StarImage blur={ramp(t, m2, m2 + 0.9)} scan={ramp(t, 0.2, m2)} label="FIRST IMAGES, 1990" ring={ramp(t, m3, m3 + 0.8)} /><Vignette /><Grain /></AbsoluteFill>);
};

// 4. measuring the edge, then the hair comparison (lines 9-11)
export const HubbleProfile: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 3), m3 = mark(params.marks, 3, 6);
  return (<AbsoluteFill><Backdrop css="#0b1630" /><GridBg color="rgba(120,160,255,0.10)" size={40} /><ProfileDiagram t={t} m2={m2} m3={m3} /></AbsoluteFill>);
};

// 5. the test rig, then a 1 mm close-up (lines 12-14)
export const HubbleRig: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 4), m3 = mark(params.marks, 3, 9), X = 30, lm = lensMoveAt(params);
  const keys: CamKey3D[] = [
    { t: 0, pos: [4, 3, 8], look: [0, 2.2, 0], fov: 34 }, { t: m2, pos: [0.8, 3.6, 3.2], look: [0, 3.4, 0], fov: 30 }, { t: m3 - 0.3, pos: [0.8, 3.7, 2.8], look: [0, 3.5, 0], fov: 28 },
    { t: m3 - 0.02, pos: [0.8, 3.7, 2.8], look: [0, 3.5, 0], fov: 28 }, { t: m3, pos: [X + 0.5, 0, 8], look: [X + 0.5, 0, 0], fov: 34 }, { t: params.length, pos: [X + 0.55, 0.1, 7], look: [X + 0.5, 0, 0], fov: 34 },
  ];
  return (
    <AbsoluteFill>
      <Backdrop css="radial-gradient(circle at 50% 50%, #3b2a1a, #0d0905 80%)" />
      <ThreeStage keys={keys} t={t} drift={0.08} ambient={0.4} key1={0.7} point={{ pos: [t < m3 ? 2 : X + 1, t < m3 ? 4 : 2, 4], color: '#ffc880', intensity: 3 }}>
        <TestRig t={t} moveAt={lm} inset={[X, 0, 0]} />
      </ThreeStage>
      <Vignette />
    </AbsoluteFill>
  );
};

// 6. light rays from the made mirror miss one point, then the blurred star (lines 15-17)
export const HubbleRays: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 5), m3 = mark(params.marks, 3, 10), X = 20, ex = ramp(t, 0.2, 1.5);
  const keys: CamKey3D[] = [
    { t: 0, pos: [0, 2.6, 10.5], look: [0, 2.6, 0], fov: 38 }, { t: m2, pos: [0, 2.6, 10.5], look: [0, 2.6, 0], fov: 38 }, { t: m2 + 0.8, pos: [0, 2.7, 4.5], look: [0, 2.7, 0], fov: 24 },
    { t: m3 - 0.02, pos: [0, 2.7, 4.5], look: [0, 2.7, 0], fov: 24 }, { t: m3, pos: [X, 0, 5], look: [X, 0, 0], fov: 30 }, { t: params.length, pos: [X + 0.1, 0.05, 4.4], look: [X, 0, 0], fov: 30 },
  ];
  return (
    <AbsoluteFill>
      <Backdrop css="#02040a" /><GridBg color="rgba(90,220,255,0.04)" size={60} />
      <ThreeStage keys={keys} t={t} drift={0.05} ambient={0.6} key1={0.2} point={{ pos: [0, 3, 4], color: '#6fe8ff', intensity: 1 }}>
        <RayScene t={t} ex={ex} />
        <Halo radius={blurRadius(1) * 0.9 * ramp(t, m3, m3 + 1.0)} position={[X, 0, 0]} />
      </ThreeStage>
      <Vignette />
    </AbsoluteFill>
  );
};

// 7. Hubble far above Earth (lines 18-19)
export const HubbleOrbitFar: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), a = 0.3 + t * 0.35;
  const keys: CamKey3D[] = [{ t: 0, pos: [0, 2, 26], look: [0, -3, 0], fov: 40 }, { t: params.length, pos: [0, 2, 22], look: [0, -3, 0], fov: 40 }];
  return (
    <AbsoluteFill>
      <Backdrop css="radial-gradient(circle at 50% 60%, #0c2a55, #01030a 80%)" />
      <ThreeStage keys={keys} t={t} drift={0.1} ambient={0.3} key1={0.5} point={{ pos: [18, 8, 10], color: SUN, intensity: 6 }}>
        <Stars seed="far" /><Earth position={[0, -9, -4]} radius={10} spin={t * 0.03} />
        <group position={[0, -9, -4]} rotation={[1.2, 0, 0.2]}>
          <mesh><torusGeometry args={[11.6, 0.02, 6, 120]} /><meshBasicMaterial color="#9fd0ff" transparent opacity={0.5} /></mesh>
          <Hubble scale={0.35} position={[11.6 * Math.cos(a), 11.6 * Math.sin(a), 0]} rotation={[0, 0, a + Math.PI / 2]} />
        </group>
      </ThreeStage>
      <Vignette />
    </AbsoluteFill>
  );
};

// 8. glasses, then the corrective optics bend the rays back (lines 20-21)
export const HubbleCorrection: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 4);
  return (<AbsoluteFill><Backdrop css="#0e2a2c" /><GridBg color="rgba(255,255,255,0.05)" size={44} /><CorrectionDiagram t={t} m2={m2} glassesAt={glassesAt(params)} lockAt={lockAt(params)} /></AbsoluteFill>);
};

// 9. servicing mission: arrival, suit work, the corrective optics docking (lines 22-24)
export const HubbleServicing: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 4), m3 = mark(params.marks, 3, 9);
  const keys: CamKey3D[] = [{ t: 0, pos: [6, 3.2, 8.5], look: [0, 1, 0], fov: 34 }, { t: m2, pos: [-1, 2.2, 5], look: [-1.2, 1.2, 1], fov: 30 }, { t: m3, pos: [1.2, 1.6, 3.4], look: [0.2, 1.1, 0], fov: 28 }, { t: params.length, pos: [2.6, 1.8, 4.2], look: [0, 1.1, 0], fov: 30 }];
  return (
    <AbsoluteFill>
      <Backdrop css="#02040b" />
      <ThreeStage keys={keys} t={t} drift={0.1} ambient={0.3} key1={1.3} point={{ pos: [4, 5, 5], color: SUN, intensity: 5 }}>
        <Stars seed="sv" /><Earth position={[0, -38, -10]} radius={30} spin={t * 0.02} /><Bay t={t} m2={m2} m3={m3} />
      </ThreeStage>
      <Vignette />
    </AbsoluteFill>
  );
};

// 10. the same sky, sharp; then a galaxy with detail (lines 25-27)
export const HubbleResults: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 2.5), m3 = mark(params.marks, 3, 5);
  return (<AbsoluteFill><Backdrop css="#0b0820" /><StarImage blur={1 - ramp(t, 0.3, m2 + 1.6)} scan={1} galaxyOn={ramp(t, m3, m3 + 0.8)} label="AFTER THE FIX, 1993" /><Vignette /><Grain /></AbsoluteFill>);
};

// 11. three decades (line 28)
export const HubbleTimeline: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params);
  return (<AbsoluteFill><Backdrop css="#18130a" /><GridBg color="rgba(255,200,80,0.07)" size={40} /><Timeline t={t} len={params.length} /></AbsoluteFill>);
};

// 12. back to orbit; the camera returns to the first frame (line 29)
export const HubbleClosing: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params);
  const keys: CamKey3D[] = [{ t: 0, pos: [3.2, 0.8, 4.2], look: [0.6, 0, 0], fov: 30 }, { ...CAM0, t: params.length }];
  return (
    <AbsoluteFill>
      <Backdrop css="radial-gradient(circle at 50% 40%, #0b1b3a, #01030a 80%)" />
      <ThreeStage keys={keys} t={t} drift={0.08} ambient={0.25} key1={0.4} point={{ pos: [10, 6, 6], color: SUN, intensity: 5 }}>
        <Stars /><Earth position={[0, -33, -8]} radius={30} spin={t * 0.02} /><Hubble rotation={[0, t * 0.12, 0]} />
      </ThreeStage>
      <Vignette /><Grain />
    </AbsoluteFill>
  );
};
