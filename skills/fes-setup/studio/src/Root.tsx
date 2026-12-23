import React from 'react';
import {Composition} from 'remotion';
import {Reel, reelFrames, type ReelProps} from './kit/Reel';
import {Sheet} from './kit/Sheet';

// Free edition: the glowing-line look, in white or one colour the user picks.
const FreeReel: React.FC<ReelProps> = (p) => <Reel {...p} font={undefined} color2={undefined} style="wire" look="3d" />;

const sample: ReelProps = {
  beats: [
    {obj: 'icon:mic', cap: 'Say one idea', hi: 'one'},
    {obj: 'icon:layout-grid', cap: 'See it as frames', hi: 'frames'},
    {obj: 'icon:message-circle', cap: 'Tell the story', hi: 'story'},
    {obj: 'icon:clapperboard', cap: 'Get your reel', hi: 'reel'},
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
