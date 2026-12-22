// Your own beats. This folder is never touched by /update-skill.
// Add a beat: create src/my/MyThing.tsx exporting a component ({f}) => lines, then register it here:
//   import {MyThing} from './MyThing';
//   export const MY_BEATS = {MyThing: {Obj: MyThing, principle: 'Staging', yaw: -0.4}};
import type {BeatFC} from '../kit/Beats';

export const MY_BEATS: Record<string, {Obj: BeatFC; principle: string; yaw: number}> = {};
