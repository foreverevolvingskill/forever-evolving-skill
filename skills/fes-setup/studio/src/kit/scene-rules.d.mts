export type Count = {text: string; pre: string; post: string; value: number; decimals: number; point: string; group: string};
export type SceneFields = {obj?: string; cap?: string; show?: string | number | (string | number)[]; from?: string | number; was?: string | number; labels?: string | string[]};
export const SCENES: Record<string, {words: string; example: string}>;
export const isScene: (obj: unknown) => boolean;
export const parseCount: (v: unknown) => Count | null;
export const formatCount: (p: Count, value: number) => string;
export const chartPoints: (show: unknown) => (Count | null)[];
export const chartLabels: (labels: unknown, points: (Count | null)[]) => string[];
export const sceneProblem: (b: SceneFields) => string | null;
