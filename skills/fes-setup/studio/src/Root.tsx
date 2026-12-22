import React from 'react';
import {Composition} from 'remotion';
import {Reel, reelFrames, type ReelProps} from './kit/Reel';
import {Sheet} from './kit/Sheet';

// Free edition: always the black and white glowing-line look.
const FreeReel: React.FC<ReelProps> = (p) => <Reel {...p} color={undefined} font={undefined} style="wire" look="3d" />;

const sample: ReelProps = {
  beats: [
    {obj: 'Bounce', cap: 'Squash and stretch', sub: 'weight'},
    {obj: 'Hammer', cap: 'Anticipation', sub: 'wind up first'},
    {obj: 'Arc', cap: 'Arcs', sub: 'nothing moves straight'},
    {obj: 'Timing', cap: 'Timing', sub: 'heavy vs light'},
  ],
};

export const Root: React.FC = () => (
  <>
  <Composition
    id="Reel"
    component={FreeReel}
    defaultProps={sample}
    fps={30}
    width={1080}
    height={1920}
    durationInFrames={reelFrames(sample)}
    calculateMetadata={({props}) => ({durationInFrames: reelFrames(props)})}
  />
  <Composition id="Sheet" component={Sheet} defaultProps={{imgs: []}} fps={30} width={1080} height={1920} durationInFrames={1} />
  </>
);
