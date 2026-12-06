# Hubble's one-millimetre mistake (Remotion + Three.js), 720x1280, about 115 s (first-guess timing)

Script: `script.txt` (29 lines). Twelve scenes, eleven different visual setups:

| Scene | Lines | Setup | What you see |
|---|---|---|---|
| Hook | 1-2 | orbit exterior | Hubble over Earth |
| Mirror | 3-5 | mirror close-up | the 2.4 m mirror beside a 1.8 m person, dimension line, sweeping light |
| FirstLight | 6-8 | photo | the first image scans in; every star blooms a halo |
| Profile | 9-11 | flat diagram | the mirror edge measured sample by sample; 2 um vs a hair, drawn to scale |
| Rig | 12-14 | test rig | the mirror and measuring tube, then a true-scale 1 mm close-up of the shifted lens |
| Rays | 15-17 | ray trace | rays from the made mirror cross the axis at different points; the star becomes a halo |
| OrbitFar | 18-19 | Earth and orbit | Hubble far above Earth |
| Correction | 20-21 | flat diagram | glasses sharpen a star; rays bend back to one point |
| Servicing | 22-24 | shuttle bay | astronauts at work; the corrective optics dock |
| Results | 25-27 | photo | the same sky, now sharp; a spiral galaxy with detail |
| Timeline | 28 | flat diagram | 1993 to 2023, three decades |
| Closing | 29 | orbit exterior | pull back to the first frame |

## Rules this project follows (skill section 18)
1. **Voiceover**: `public/voice.mp3` is not included. See `voice-direction.md`. The render workflow still renders without it, as a DRAFT named `hubble-DRAFT-no-voice.mp4` (a silent placeholder is made on the runner).
2. **Phenomenon sound effects**: space is silent, so these are the machinery and instruments: polisher rub and whirr (bed), measuring beeps, light-ray ticks, data blips, ratchet clicks, thruster puffs, a focus-lock chirp, spacecraft hum (bed) and suit radio hiss (bed). Each scene lists them in `src/data/hubble.plan.json`, and every sound fires from the same state that draws the picture (for example each ray tick lands when that ray reflects). All sounds in `public/sfx` are synthesised PLACEHOLDERS.
3. **Visual variety**: setups, scale changes, flat diagram beats and crossfade styles are in the plan and checked by `npm test`.

## Accuracy notes
- The mirror error is drawn greatly exaggerated (the true error is about two millionths of the mirror's size) and labelled so. The 1 mm close-up is true to scale at its own zoom (1 unit = 1 mm).
- Sub-sentence timing is a fraction of the line; only sentence times come from the voice.

## Run
    npm install
    npm run sfx        # placeholder sounds + music bed
    npm run script     # script.txt + plan -> src/data/hubble.json (FIRST-GUESS timings)
    # record the voiceover -> public/voice.mp3, transcribe with Whisper (word timestamps) -> whisper.json
    npm run retime     # real sentence times, then re-derives the sound cues
    npm test           # physics, sound layers, visual variety, retime
    npm run dev        # Remotion Studio
    npm run test-render   # frames 0-150 first, then npm run render
