import type React from 'react';
import type { SceneProps } from '../lib/types';
import { HubbleHook, HubbleMirror, HubbleFirstLight, HubbleProfile, HubbleRig, HubbleRays, HubbleOrbitFar, HubbleCorrection, HubbleServicing, HubbleResults, HubbleTimeline, HubbleClosing } from './HubbleScenes';
export const registry: Record<string, React.FC<SceneProps>> = { HubbleHook, HubbleMirror, HubbleFirstLight, HubbleProfile, HubbleRig, HubbleRays, HubbleOrbitFar, HubbleCorrection, HubbleServicing, HubbleResults, HubbleTimeline, HubbleClosing };
