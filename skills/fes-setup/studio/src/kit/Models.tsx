// Forever Evolving Skill: ready 3D props. Each is a small free-to-reuse model (see public/models/manifest.json for where it came from).
// Use in reel.json as {"obj": "model:burger"}. Find names with: node objects.mjs find <word>
// A prop can do something, not only turn: {"obj": "model:tomato", "move": "hop"}. The moves are turn, hop, double, stack and drive.
// One model, every look: glowing edges in the line look, its own colours in the solid look. Owned by the skill.
import React, {useContext, useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {DEPTH, Glass} from './Depth';
import manifest from '../../public/models/manifest.json';
import {FloorDisc, Ln, LookCtx, ShadowRing, TAU, tween, wobble, type V3} from './WireKit';

/** turn: lands and turns slowly. hop: crouches, jumps, lands with weight. double: a second one drops in.
 *  stack: comes apart in layers, then drops together. drive: wheels turn, the body rides on its springs. */
export const MODEL_MOVES = ['turn', 'hop', 'double', 'stack', 'drive'] as const;
export type ModelMove = (typeof MODEL_MOVES)[number];

type Entry = {name: string; file: string; tags: string[]; move?: string; layers?: number[]};
const BY_NAME = new Map((manifest as Entry[]).map((m) => [m.name, m]));
export const hasModel = (name: string) => BY_NAME.has(name);
/** the move a prop makes when the beat names none: a car drives, a burger stacks, everything else turns */
export const modelMove = (name: string, asked?: string): ModelMove => {
  const m = asked ?? BY_NAME.get(name)?.move ?? 'turn';
  if (m === 'none') return 'turn';
  if (!(MODEL_MOVES as readonly string[]).includes(m)) throw new Error(`No move called "${m}" for a 3D prop. Use one of: ${MODEL_MOVES.join(', ')}.`);
  return m as ModelMove;
};

const cache = new Map<string, THREE.Group>();
const SIZE = 3.7; //                                   the model is scaled so its largest side is this many world units
const SIZE_FOR: Partial<Record<ModelMove, number>> = {hop: 3.4, double: 3.1, stack: 3.4, drive: 4.6}; // room to jump, room for two, a car fills the floor
const EDGE_W = 2.6;
const TOP = 4.1; //                                    nothing may reach higher than this: above it the phone apps cover the picture

/** load once, and hold the render until the model has actually been drawn (not just fetched) */
const useModel = (name: string) => {
  const url = staticFile(BY_NAME.get(name)!.file);
  const [scene, setScene] = useState<THREE.Group | null>(cache.get(url) ?? null);
  const [handle] = useState(() => (cache.has(url) ? null : delayRender(`model ${name}`)));
  useEffect(() => {
    if (cache.has(url)) { setScene(cache.get(url)!); return; }
    new GLTFLoader().load(url, (g) => { cache.set(url, g.scene); setScene(g.scene); },
      undefined, () => { if (handle !== null) continueRender(handle); }); //   a missing file shows nothing rather than stopping the reel
  }, [url, name, handle]);
  // The canvas only draws when the frame number changes. A model that arrives later is in the tree but not on screen,
  // so draw once more by hand, then release the hold: the captured frame then includes the model.
  const advance = useThree((st) => st.advance);
  useEffect(() => {
    if (!scene) return undefined;
    const t = setTimeout(() => { advance(performance.now()); if (handle !== null) continueRender(handle); }, 0);
    return () => clearTimeout(t);
  }, [scene, handle, advance]);
  return scene;
};

/** the sharp edges of a geometry as line pairs, moved by `m`: a clean drawing, not a triangle mesh */
const edgesOf = (geo: THREE.BufferGeometry, m: THREE.Matrix4, out: V3[]) => {
  const a = new THREE.EdgesGeometry(geo, 28).attributes.position.array as Float32Array; //   only edges sharper than 28 degrees
  const v = new THREE.Vector3();
  for (let i = 0; i < a.length; i += 3) { v.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(m); out.push([v.x, v.y, v.z]); }
};

/** centre the model on the floor and scale it to `size`; returns the fitted group and its outline as line pairs */
const useFitted = (scene: THREE.Group | null, size = SIZE) => useMemo(() => {
  if (!scene) return null;
  const root = scene.clone(true);
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const dim = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  const k = size / Math.max(dim.x, dim.y, dim.z, 0.001);
  const fit = new THREE.Matrix4().makeScale(k, k, k).multiply(new THREE.Matrix4().makeTranslation(-mid.x, -box.min.y, -mid.z));
  const edges: V3[] = [], glass: {geo: THREE.BufferGeometry; matrix: THREE.Matrix4}[] = [];
  const spin: {at: V3; lines: V3[]; geo: THREE.BufferGeometry; matrix: THREE.Matrix4}[] = []; // the wheels of the line look
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    meshes.push(m);
    const matrix = new THREE.Matrix4().multiplyMatrices(fit, m.matrixWorld);
    if (DEPTH && /wheel/i.test(m.name)) { //                       drawn around its own axle, so it can turn
      const c = new THREE.Vector3().setFromMatrixPosition(matrix), own = new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z).multiply(matrix), lines: V3[] = [];
      edgesOf(m.geometry, own, lines); spin.push({at: [c.x, c.y, c.z], lines, geo: m.geometry, matrix: own});
      return;
    }
    edgesOf(m.geometry, matrix, edges); glass.push({geo: m.geometry, matrix});
  });
  // parts that can move on their own: wheels, and the body they carry
  const wheels: THREE.Object3D[] = [], body: THREE.Object3D[] = [];
  root.traverse((o) => { if (/wheel/i.test(o.name)) wheels.push(o); });
  if (wheels.length) for (const m of meshes) if (!wheels.includes(m)) body.push(m);
  for (const o of [...wheels, ...body]) o.userData.rest = {y: o.position.y, rx: o.rotation.x};
  return {root, fit, edges, glass, spin, meshes, wheels, body, k, minY: box.min.y, height: dim.y * k, width: Math.max(dim.x, dim.z) * k};
}, [scene, size]);
type Fitted = NonNullable<ReturnType<typeof useFitted>>;

/** the prop itself, standing on the floor at the origin */
const Pane: React.FC<{geo: THREE.BufferGeometry; matrix: THREE.Matrix4}> = ({geo, matrix}) => <mesh geometry={geo} matrixAutoUpdate={false} matrix={matrix}><Glass /></mesh>;
const Body: React.FC<{fitted: Fitted; object?: THREE.Object3D; roll?: number}> = ({fitted, object, roll = 0}) => {
  const {solid} = useContext(LookCtx);
  return solid
    ? <group matrixAutoUpdate={false} matrix={fitted.fit}><primitive object={object ?? fitted.root} /></group>
    : (
      <>
        {DEPTH && fitted.glass.map((g, i) => <Pane key={i} {...g} />)}
        <Ln pts={fitted.edges} seg w={EDGE_W} />
        {fitted.spin.map((s, i) => <group key={`w${i}`} position={s.at} rotation={[roll, 0, 0]}><Pane geo={s.geo} matrix={s.matrix} />{s.lines.length ? <Ln pts={s.lines} seg w={EDGE_W} /> : null}</group>)}
      </>
    );
};

const squash = (s: number): V3 => [1 + s * 0.5, 1 - s, 1 + s * 0.5];
const shadowR = (fitted: Fitted) => Math.min(1.6, fitted.width * 0.42);

// ---- turn: the calm one. It lands with a small overshoot, then turns slowly so its depth reads.
const Turn: React.FC<{fitted: Fitted; f: number; first?: boolean}> = ({fitted, f, first}) => {
  const arrive = first ? 1 : Math.min(1, f / 10);
  const pop = 1 + (first ? 0.14 : 0.08) * Math.exp(-0.26 * f) * Math.cos(0.5 * f); //   squash and settle on landing
  const turn = 0.5 * Math.sin((f / 90) * TAU) + 0.35; //                               a slow part-turn, never a full spin
  const breathe = 1 + 0.012 * Math.sin((f / 66) * TAU);
  return (
    <>
      <ShadowRing height={0.15} r={shadowR(fitted)} />
      <group rotation={[0, turn, 0]} scale={[arrive * breathe / Math.sqrt(pop), arrive * pop * breathe, arrive * breathe / Math.sqrt(pop)]}><Body fitted={fitted} /></group>
    </>
  );
};

// ---- hop: anticipation and squash. It turns, crouches, jumps and lands with weight; a tall thing also tips in the air.
// One hop takes 60 frames (crouch from frame 23, off the floor at 30, down at 43) and repeats on a long beat.
export const HOP_LANDS = 43;
const Hop: React.FC<{fitted: Fitted; f: number}> = ({fitted, f}) => {
  const A = 30, N = 13, P = 60, lead = 7;
  const n = f < A - lead ? 0 : Math.floor((f - (A - lead)) / P); //     hops finished so far
  const h = f < A - lead ? f : A - lead + ((f - (A - lead)) % P); //     the frame inside this hop
  const tall = fitted.height > fitted.width * 1.5;
  const t = (h - A) / N, up = h < A || h > A + N ? 0 : 4 * (tall ? 0.55 : 0.6) * t * (1 - t);
  const crouch = h < A ? tween(h, A - (tall ? lead : 5), A - 1, 0, tall ? 0.2 : 0.13) : 0;
  const s = crouch - (up > 0.05 ? 0.07 : 0) + wobble(h, A + N, 0.2, 0.18, 0.7);
  const tip = !tall ? 0 : up > 0 ? 0.28 * Math.sin(t * Math.PI) : wobble(h, A + N, -0.12, 0.1, 0.45);
  const spin = tall ? f * 0.05 : f * 0.028 + 1.4 * (n + tween(h, A, A + N, 0, 1, 'linear'));
  return (
    <>
      <ShadowRing height={up + 0.1} r={shadowR(fitted)} />
      <group position={[0, up, 0]} rotation={[0, 0, tip]} scale={squash(s)}><group rotation={[0, spin, 0]}><Body fitted={fitted} /></group></group>
    </>
  );
};

// ---- double: timing. One stands there, then a second drops in: on top when the thing is flat, beside it when it is tall.
export const DOUBLE_LANDS = 36;
const Double: React.FC<{fitted: Fitted; f: number}> = ({fitted, f}) => {
  const {solid} = useContext(LookCtx);
  const twin = useMemo(() => (solid ? fitted.root.clone(true) : undefined), [fitted, solid]);
  // the second one pops into view a little above (so it never comes from outside the picture), hangs for a moment, then drops
  const from = 19, go = 27, L = DOUBLE_LANDS;
  const grow = tween(f, from, from + 7, 0.01, 1, 'overshoot');
  const flat = fitted.height < fitted.width * 0.8;
  const fitTwo = flat ? Math.min(1, (TOP - 0.8) / (2 * fitted.height)) : 1; //   two on top of each other still have to fit under the top line
  const air = flat ? Math.max(0.4, Math.min(1.5, (TOP - 0.3) / fitTwo - 2 * fitted.height)) : 1.5;
  const fall = f < go ? air : air * (1 - Math.pow(Math.min(1, (f - go) / (L - go)), 2));
  const s = wobble(f, L, 0.17, 0.18, 0.75);
  const turn = 0.25 + f * 0.022;
  if (flat) return ( //                                                  flat: the second lands on top and both give
    <>
      <ShadowRing height={0.1} r={shadowR(fitted)} />
      <group rotation={[0, turn, 0]} scale={fitTwo}>
        <group scale={squash(s)}><Body fitted={fitted} /></group>
        {f >= from ? <group position={[0, fitted.height * (1 - s) + fall, 0]} rotation={[0, 0.12, 0]} scale={squash(s * 0.6).map((v) => v * 0.95 * grow) as V3}><Body fitted={fitted} object={twin} /></group> : null}
      </group>
    </>
  );
  const k = Math.min(0.74, 2.1 / fitted.width), off = fitted.width * k * 0.56; // tall: the first steps aside, the second lands next to it
  const x = tween(f, from - 6, from + 6, 0, off);
  return (
    <>
      <ShadowRing x={-x} height={0.1} r={shadowR(fitted) * k} />
      <group position={[-x, 0, 0]} rotation={[0, turn, 0]} scale={k}><Body fitted={fitted} /></group>
      {f >= from ? (
        <>
          <ShadowRing x={off} height={fall + 0.1} r={shadowR(fitted) * k} />
          <group position={[off, fall, 0]} scale={squash(s).map((v) => v * k * grow) as V3}><group rotation={[0, turn + 0.6, 0]}><Body fitted={fitted} object={twin} /></group></group>
        </>
      ) : null}
    </>
  );
};

/** cut the prop into layers, bottom to top. Every separate piece of the model is found by joining vertices that share a place
 *  and following the triangles; pieces are then grouped by how high they start. `cuts` (model units) fixes the levels by hand. */
const layersOf = (fitted: Fitted, cuts?: number[]) => {
  type Piece = {mesh: THREE.Mesh; index: number[]; low: number};
  const pieces: Piece[] = [];
  const v = new THREE.Vector3();
  for (const mesh of fitted.meshes) {
    const g = mesh.geometry as THREE.BufferGeometry, pos = g.attributes.position;
    const at = g.index ? (i: number) => g.index!.getX(i) : (i: number) => i, count = g.index ? g.index.count : pos.count;
    const par = Array.from({length: pos.count}, (_, i) => i);
    const root = (x: number) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    const seen = new Map<string, number>();
    for (let i = 0; i < pos.count; i++) { const key = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`; if (seen.has(key)) par[root(i)] = root(seen.get(key)!); else seen.set(key, i); }
    for (let t = 0; t + 2 < count; t += 3) { par[root(at(t))] = root(at(t + 1)); par[root(at(t + 1))] = root(at(t + 2)); }
    const byRoot = new Map<number, Piece>();
    for (let i = 0; i < pos.count; i++) {
      const r = root(i), y = v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld).y;
      const p = byRoot.get(r) ?? {mesh, index: [], low: Infinity};
      p.low = Math.min(p.low, y); byRoot.set(r, p);
    }
    for (let t = 0; t + 2 < count; t += 3) byRoot.get(root(at(t)))!.index.push(at(t), at(t + 1), at(t + 2));
    pieces.push(...[...byRoot.values()].filter((p) => p.index.length));
  }
  pieces.sort((a, b) => a.low - b.low);
  let levels = cuts;
  if (!levels) { //                                                      the three widest gaps between pieces, when they are real gaps
    const tall = fitted.height / fitted.k, gaps = pieces.slice(1).map((p, i) => ({at: (p.low + pieces[i].low) / 2, gap: p.low - pieces[i].low}));
    levels = gaps.filter((x) => x.gap > tall * 0.06).sort((a, b) => b.gap - a.gap).slice(0, 3).map((x) => x.at).sort((a, b) => a - b);
  }
  const groups: Piece[][] = Array.from({length: levels.length + 1}, () => []);
  for (const p of pieces) groups[levels.filter((c) => p.low >= c).length].push(p);
  return groups.filter((grp) => grp.length).map((grp) => {
    const lines: V3[] = [];
    const parts = grp.map((p) => {
      const geo = p.mesh.geometry.clone(); geo.setIndex(p.index);
      const matrix = new THREE.Matrix4().multiplyMatrices(fitted.fit, p.mesh.matrixWorld);
      edgesOf(geo, matrix, lines);
      return {geo, matrix, material: p.mesh.material};
    });
    return {parts, lines};
  });
};

// ---- stack: timing and weight. The prop hangs in the air in layers, then the layers drop one after another and it settles.
export const STACK_LANDS = 25;
const Stack: React.FC<{fitted: Fitted; f: number; cuts?: number[]}> = ({fitted, f, cuts}) => {
  const {solid} = useContext(LookCtx);
  const layers = useMemo(() => layersOf(fitted, cuts), [fitted, cuts]);
  if (layers.length < 2) return <Hop fitted={fitted} f={f} />; //         one solid piece cannot come apart: it hops instead
  const n = layers.length, room = Math.max(0.3, Math.min(1.25, TOP - fitted.height));
  const lift = (i: number) => (room * i) / (n - 1) * (0.82 + 0.18 * (i / (n - 1))); //   a little more air towards the top
  const land = (i: number) => STACK_LANDS - 2 * (n - 1 - i);
  const hover = Math.sin((f / 40) * TAU) * 0.03;
  const up = (i: number) => (i === 0 ? 0 : f < 14 ? lift(i) + hover * i : (lift(i) + hover * i) * (1 - Math.pow(Math.min(1, (f - 12) / (land(i) - 12)), 2)));
  const s = wobble(f, STACK_LANDS, 0.2, 0.2, 0.75);
  return (
    <>
      <ShadowRing height={0.1} r={shadowR(fitted)} />
      <group rotation={[0, -0.25 + f * 0.022, 0]} scale={squash(s)}>
        {layers.map((l, i) => (
          <group key={i} position={[0, up(i), 0]}>
            {solid ? l.parts.map((p, j) => <mesh key={j} geometry={p.geo} material={p.material} matrixAutoUpdate={false} matrix={p.matrix} />) : <>{DEPTH && l.parts.map((p, j) => <Pane key={j} geo={p.geo} matrix={p.matrix} />)}<Ln pts={l.lines} seg w={EDGE_W} /></>}
          </group>
        ))}
      </group>
    </>
  );
};

// ---- drive: secondary action. The wheels turn, the body rides on its springs and dips once as if braking.
// It always drives straight ahead, never round: on a road it keeps to the road and the street goes by; anywhere else it drives in from the left and stops.
/** how far the whole beat is slid sideways right now, so a car's wheels turn on the way in and out too */
export const ShiftCtx = React.createContext(0);
const AHEAD = 1.2; //                                             three quarters to the right, so the front can be seen
const Drive: React.FC<{fitted: Fitted; f: number; first?: boolean; road?: boolean}> = ({fitted, f, first, road}) => {
  const {solid} = useContext(LookCtx), shift = useContext(ShiftCtx);
  const go = road ? 0 : (first ? 0 : tween(f, 0, 30, -2.4, 0, 'slowOut')) + 0.004 * f, roll = road ? f * 0.3 : (go + shift) / 0.42; // the wheels turn as far as the car has moved
  const bob = 0.012 * Math.sin(f * 0.9), dip = road || first ? 0 : wobble(f, 24, -0.05, 0.07, 0.4), yaw = road ? Math.PI / 2 : AHEAD;
  for (const w of fitted.wheels) w.rotation.x = w.userData.rest.rx + roll;
  for (const b of fitted.body) { b.position.y = b.userData.rest.y + bob * 0.35; b.rotation.x = b.userData.rest.rx + dip; }
  return (
    <group position={[Math.sin(yaw) * go, 0, Math.cos(yaw) * go]}>
      <ShadowRing height={0.1} r={shadowR(fitted)} />
      <group rotation={[0, yaw, 0]} position={[0, solid ? 0 : bob * 2, 0]}><Body fitted={fitted} roll={roll} /></group>
    </group>
  );
};

/** a prop as a beat */
export const ModelObj: React.FC<{name: string; f: number; first?: boolean; move?: ModelMove; road?: boolean}> = ({name, f, first, move = 'turn', road}) => {
  const fitted = useFitted(useModel(name), SIZE_FOR[move] ?? SIZE);
  if (!fitted) return <FloorDisc />;
  return (
    <>
      <FloorDisc />
      {move === 'hop' ? <Hop fitted={fitted} f={f} />
        : move === 'double' ? <Double fitted={fitted} f={f} />
        : move === 'stack' ? <Stack fitted={fitted} f={f} cuts={BY_NAME.get(name)?.layers} />
        : move === 'drive' ? <Drive fitted={fitted} f={f} first={first} road={road} />
        : <Turn fitted={fitted} f={f} first={first} />}
    </>
  );
};
