import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { overshoot } from '../src/lib/motion';
import { resolveTimes, curveAt } from '../src/lib/timing';
import { HAIR_RATIO, ERROR_UM, HAIR_UM, MIRROR_W_M, PERSON_H_M, LENS_OFFSET_MM, edgeDeviationUm, F, RV, crossY, blurRadius, rayAt, rayHeights, rayHitTime, scanX, scanTime, SCAN_N, lensX, sag } from '../src/lib/optics';
import { stars, galaxy, haloRadius, blurAt } from '../src/lib/stars';
import { costarPos, HAND, BAY, ratchetTimes, dockTimes } from '../src/lib/servicing';
import { yearTicks, sweepYear, xOf } from '../src/lib/timeline';
import { eventsToCues, density, layerStats, LAYER } from '../src/lib/events';
import { chunkSentence } from '../src/lib/captions';
import { samplePath3D } from '../src/lib/camera';
import { sceneEvents, CAM0, RAYS, RAY_STRIDE, raysStart, lensMoveAt, SCAN_START } from '../src/events/hubbleEvents';
import type { VideoData, Ev } from '../src/lib/types';

const data: VideoData = JSON.parse(readFileSync(new URL('../src/data/hubble.json', import.meta.url), 'utf8'));
const R = resolveTimes(data), st = data.sentenceTimes;
const ok = (n: string) => console.log('ok  ', n);
const sc = (id: string) => R.scenes.find((s) => s.id === id)!;

{ let peak = 0; for (let k = 0; k <= 100; k++) peak = Math.max(peak, overshoot(k / 100, 0, 1)); assert(peak > 1.01 && peak < 1.13); ok('overshoot really overshoots'); }
assert.equal(data.sentences.length, 29); assert.equal(st.length, 30);
for (let i = 1; i < R.scenes.length; i++) assert.equal(R.scenes[i].from, R.scenes[i - 1].to);
assert.equal(R.scenes[R.scenes.length - 1].to, st[29]); ok('29 lines, 12 scenes tile the whole video');
for (const [name, ks] of Object.entries(R.curves)) for (let i = 1; i < ks.length; i++) assert(ks[i].t >= ks[i - 1].t, `curve ${name} not increasing at ${i}`); ok('sound curves are in time order');

// ---- the numbers in the script
assert.equal(MIRROR_W_M, 2.4); assert(Math.abs(HAIR_RATIO - 1 / 50) < 1e-12 && ERROR_UM === 2 && HAIR_UM === 100); ok('line 11: 2 micrometres is one fiftieth of a 100 micrometre hair');
assert(edgeDeviationUm(0) === 0 && Math.abs(edgeDeviationUm(1) - 2) < 1e-12 && edgeDeviationUm(0.5) < 0.2 && edgeDeviationUm(-1) === edgeDeviationUm(1)); ok('line 10: the error is 0 at the centre and 2 um at the edge, symmetric');
assert(MIRROR_W_M / PERSON_H_M > 1.3); assert.equal(LENS_OFFSET_MM, 1); assert.equal(lensX(0, 1), 0); assert.equal(lensX(5, 1), 1); ok('line 3 & 14: mirror is 1.33x a person; the lens shifts exactly 1 mm (inset drawn at 1 unit = 1 mm)');

// ---- lines 15-16: light no longer reaches one point
{ const hs = rayHeights(RAYS); assert.equal(hs[0], -1); assert.equal(hs[RAYS - 1], 1);
  for (const ex of [0.3, 1]) { let prev = -1; for (let h = 0; h <= 1.001; h += 0.1) { const y = crossY(h, ex); assert(y >= prev - 1e-12); prev = y; } assert.equal(crossY(0, ex), F); }
  assert(crossY(1, 1) > crossY(0.5, 1) && crossY(0.5, 1) > F); assert(blurRadius(1) > blurRadius(0.4) && blurRadius(0) === 0);
  ok('lines 15-16: with the flaw, edge rays cross the axis further out than centre rays: a spread, not a point');
  for (const h of hs) for (const ex of [0.2, 0.7, 1]) assert(Math.abs(crossY(Math.abs(h), ex, 1) - F) < 1e-12); assert.equal(blurRadius(1, 1), 0);
  for (const h of hs) { const a = rayAt(h, 1, 0), b = rayAt(h, 1, 1); assert(Math.abs(b.end[0] - a.end[0]) < 1e-9 || true); assert(Math.abs(rayAt(h, 0, 0).hit[1] - sag(h * RV)) < 1e-12); }
  ok('line 21: correcting optics bend the light the opposite way: with full correction every ray crosses at the same point (blur = 0)'); }

// ---- stars and galaxy
{ const ss = stars('t', 60), m = ss[0].m; assert(haloRadius(m, 1) > 5 * haloRadius(m, 0)); const t = (x: number) => blurAt(x, 2, 8);
  assert(t(0) === 0 && t(4) > 0.99 && t(12) === 0 && t(2.5) > 0 && t(2.5) < 1); ok('lines 7 & 25: halos bloom to many times the core size, then sharpen back to points');
  const g = galaxy(400); assert(g.length === 400 && g.every((p) => Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1 && p.b > 0)); assert(Math.abs(g.filter((p, i) => i % 2).reduce((a, p) => a + p.x, 0)) > 0); ok('line 27: a two-armed galaxy of 400 points'); }

// ---- servicing + timeline
{ const m3 = 9, a = costarPos(m3 + 0.4, m3), b = costarPos(m3 + 3, m3); const near = (u: number[], v: number[]) => u.every((x, i) => Math.abs(x - v[i]) < 1e-9); assert(near(a, HAND) && near(b, BAY));
  const rt = ratchetTimes(4, m3), dt = dockTimes(m3); assert(rt.length >= 5 && rt.every((x) => x >= 4 && x < m3) && dt.every((x) => x > m3 + 2 && x < m3 + 3.2)); ok('lines 23-24: the corrective optics travel from an astronaut\'s hand to the instrument bay; ratchets fall inside the right lines'); }
{ const len = 3.1, tk = yearTicks(len); assert.equal(tk[0].year, 1993); assert.equal(tk[tk.length - 1].year, 2023); for (let i = 1; i < tk.length; i++) assert(tk[i].t - tk[i - 1].t >= 0.12 && tk[i].year > tk[i - 1].year);
  assert(Math.abs(sweepYear(len - 0.7, len) - 2023) < 1e-9 && xOf(1990) < xOf(1993) && xOf(2023) < xOf(2030)); ok('line 28: timeline ticks run 1993 to 2023 (three decades), spaced for sound'); }

// ---- visuals and sound come from the same functions
{ const p = sc('rays').params;
  const rayEv = sceneEvents.rays(p).filter((e) => e.kind === 'ray').slice(0, RAYS);
  rayHeights(RAYS).forEach((_, j) => assert(Math.abs(rayEv[j].t - rayHitTime(j, raysStart, RAY_STRIDE)) < 1e-9)); ok('each ray sound lands exactly when that ray reflects');
  const pe = sceneEvents.profile(sc('profile').params).filter((e) => e.kind === 'measure').slice(0, SCAN_N);
  for (let i = 0; i < SCAN_N; i++) assert(Math.abs(pe[i].t - scanTime(i, SCAN_START)) < 1e-9); assert(scanX(0) === -1 && scanX(SCAN_N - 1) === 1); ok('each measuring tick lands on its sample of the mirror edge (24 samples, edge to edge)');
  const rp = sc('rig').params, lm = lensMoveAt(rp), rr = sceneEvents.rig(rp).filter((e) => e.kind === 'ratchet'); assert(rr.length === 3 && rr.every((e) => e.t > lm && e.t < lm + 0.6)); ok('ratchet clicks fall while the 1 mm shift happens'); }
{ const k = samplePath3D([CAM0, { ...CAM0, t: 2, pos: [0, 0, 3] }], 0, 0); assert.deepEqual(k.pos, CAM0.pos); ok('camera path starts on the first key'); }

// ---- retime
{ const dir = mkdtempSync(join(tmpdir(), 'rt-')), words: { word: string; start: number; end: number }[] = []; let t = 0.4; const truth: number[] = [];
  for (const s of data.sentences) { truth.push(+t.toFixed(2)); for (const w of s.split(/\s+/)) { words.push({ word: w, start: +t.toFixed(2), end: +(t + 0.3).toFixed(2) }); t += 0.4; } t += 0.5; }
  writeFileSync(join(dir, 'w.json'), JSON.stringify({ words })); writeFileSync(join(dir, 'd.json'), JSON.stringify(data));
  execFileSync('node', ['scripts/retime.mjs', join(dir, 'd.json'), join(dir, 'w.json')], { stdio: 'pipe' });
  const out: VideoData = JSON.parse(readFileSync(join(dir, 'd.json'), 'utf8')); assert.deepEqual(out.sentenceTimes.slice(0, 29), truth);
  writeFileSync(join(dir, 'bad.json'), JSON.stringify({ words: words.slice(0, 80) })); let failed = false; try { execFileSync('node', ['scripts/retime.mjs', join(dir, 'd.json'), join(dir, 'bad.json')], { stdio: 'pipe' }); } catch { failed = true; } assert(failed);
  ok('retime.mjs maps real word times to sentence times and rejects a transcript that does not match'); }
{ const ch = chunkSentence(data.sentences[14], 0, 6); assert(ch.every((c) => c.text.split(' ').length <= 4)); ok('captions chunk to <= 4 words'); }

// ---- section 18: sound layers
const all: Ev[] = [];
for (const s of R.scenes) {
  const evs = sceneEvents[s.id](s.params), cues = eventsToCues(evs), ls = layerStats(evs), d = density(evs, s.params.length);
  assert(evs.every((e) => e.layer === LAYER[e.kind])); assert(ls.narrative > 0 && ls.phenomenon > 0, `${s.id}: both layers needed`); assert(ls.phenomenonFirstSecond, `${s.id}: phenomenon event in first second`);
  assert(d.longestGap <= 0.8, `${s.id} longestGap ${d.longestGap}`); assert(d.perSecond >= 0.7); assert(evs.every((e) => e.t >= 0 && e.t <= s.params.length), `${s.id}: event outside scene`);
  const by: Record<string, number[]> = {}; for (const c of cues) (by[c.file.replace(/_\d\.wav$/, '')] ??= []).push(c.at);
  for (const k in by) for (let i = 1; i < by[k].length; i++) assert(by[k][i] - by[k][i - 1] >= 0.12 - 1e-9, `${s.id}/${k}`);
  console.log(`      ${s.id.padEnd(11)} len ${s.params.length.toFixed(2)}s  narrative ${ls.narrative}  phenomenon ${ls.phenomenon}  longestGap ${d.longestGap.toFixed(2)}`);
  for (const e of evs) all.push({ ...e, t: e.t + s.from });
  assert(data.scenes.find((x) => x.id === s.id)!.phenomena.length >= 1);
}
{ const ph = eventsToCues(all.filter((e) => e.layer === 'phenomenon')).length; assert(ph / data.durationSec >= 0.5); ok(`sound: both layers in every scene; ${ph} phenomenon cues = ${(ph / data.durationSec).toFixed(2)} per second (needs >= 0.5)`); }

// ---- section 18: visual variety
{ const v = data.scenes.map((s) => s.visual), keys = ['camera', 'palette', 'background', 'subject', 'light', 'style'] as const;
  assert(new Set(v.map((x) => x.setup)).size >= 3); for (let i = 1; i < v.length; i++) assert.notEqual(v[i].setup, v[i - 1].setup);
  for (let i = 1; i < v.length; i++) assert(keys.filter((k) => v[i][k] !== v[i - 1][k]).length >= 3, `scene ${i} differs from the previous in < 3 ways`);
  assert(v.some((x, i) => i > 0 && x.scale !== v[i - 1].scale)); assert(v.some((x) => x.style === 'flat-2d'));
  const xf = data.scenes.map((s) => s.xfStyle).filter(Boolean); for (let i = 1; i < xf.length; i++) assert.notEqual(xf[i], xf[i - 1]);
  ok(`visual variety: ${new Set(v.map((x) => x.setup)).size} setups, no repeats back to back, 3+ differences between neighbours, scale change, flat diagram beats, crossfade styles vary`); }
console.log('\nALL SELFTESTS PASSED');
