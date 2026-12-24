// Free edition: simple flat lines. The studio asks this file for depth, and the free edition has none.
import type React from 'react';
import * as THREE from 'three';
import type {V3} from './WireKit';
export const DEPTH = false as boolean;
type Deep = {none: true};
export const Glass: React.FC<{o?: number}> = () => null;
export const glassColour = (_ink?: string) => new THREE.Color('#000000');
export const useSlabs = (_strokes: V3[][], _on: boolean): Deep | null => null;
export const SlabStroke: React.FC<{deep: Deep; i: number; left: number; keep: number}> = () => null;
export const SlabFaces: React.FC<{deep: Deep; shell: number}> = () => null;
export const GoldenFlower: React.FC<{f: number}> = () => null;
export const GoldenBurst: React.FC<{f: number; y: number}> = () => null;
