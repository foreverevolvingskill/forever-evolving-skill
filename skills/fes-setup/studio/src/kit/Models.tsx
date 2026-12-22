// Forever Evolving Skill: ready 3D props. Each is a small free-to-reuse model (see public/models/manifest.json for where it came from).
// Use in reel.json as {"obj": "model:burger"}. Find names with: node objects.mjs find <word>
// One model, every look: glowing edges in the line look, its own colours in the solid look. Owned by the skill.
import React, {useContext, useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import manifest from '../../public/models/manifest.json';
import {FloorDisc, Ln, LookCtx, ShadowRing, type V3} from './WireKit';

type Entry = {name: string; file: string; tags: string[]};
const BY_NAME = new Map((manifest as Entry[]).map((m) => [m.name, m]));
export const hasModel = (name: string) => BY_NAME.has(name);

const cache = new Map<string, THREE.Group>();
const SIZE = 3.7; //                                   the model is scaled so its largest side is this many world units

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

/** centre the model on the floor and scale it to SIZE; returns the fitted group and its outline as line pairs */
const useFitted = (scene: THREE.Group | null) => useMemo(() => {
  if (!scene) return null;
  const root = scene.clone(true);
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  const k = SIZE / Math.max(size.x, size.y, size.z, 0.001);
  const fit = new THREE.Matrix4().makeScale(k, k, k).multiply(new THREE.Matrix4().makeTranslation(-mid.x, -box.min.y, -mid.z));
  const edges: V3[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const e = new THREE.EdgesGeometry(m.geometry, 28); //   only edges sharper than 28 degrees: a clean drawing, not a triangle mesh
    const a = e.attributes.position.array as Float32Array;
    const w = new THREE.Matrix4().multiplyMatrices(fit, m.matrixWorld);
    const v = new THREE.Vector3();
    for (let i = 0; i < a.length; i += 3) { v.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(w); edges.push([v.x, v.y, v.z]); }
  });
  return {root, fit, edges, height: size.y * k, width: Math.max(size.x, size.z) * k};
}, [scene]);

/** a prop as a beat: it lands with a small overshoot, then turns slowly so its depth reads */
export const ModelObj: React.FC<{name: string; f: number; first?: boolean}> = ({name, f, first}) => {
  const {solid} = useContext(LookCtx);
  const fitted = useFitted(useModel(name));
  const arrive = first ? 1 : Math.min(1, f / 10);
  const pop = 1 + (first ? 0.14 : 0.08) * Math.exp(-0.26 * f) * Math.cos(0.5 * f); //   squash and settle on landing
  const turn = 0.5 * Math.sin((f / 90) * Math.PI * 2) + 0.35; //                        a slow part-turn, never a full spin
  const breathe = 1 + 0.012 * Math.sin((f / 66) * Math.PI * 2);
  if (!fitted) return <FloorDisc />;
  return (
    <>
      <FloorDisc />
      <ShadowRing height={0.15} r={Math.min(1.6, fitted.width * 0.42)} />
      <group rotation={[0, turn, 0]} scale={[arrive * breathe / Math.sqrt(pop), arrive * pop * breathe, arrive * breathe / Math.sqrt(pop)]}>
        {solid
          ? <group matrixAutoUpdate={false} matrix={fitted.fit}><primitive object={fitted.root} /></group>
          : <Ln pts={fitted.edges} seg w={2.6} />}
      </group>
    </>
  );
};
