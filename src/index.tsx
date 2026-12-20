import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Video} from './Video';
import {Avatar} from './Avatar';
import {totalFrames, type Storyboard} from './storyboard';
import sample from '../stories/airbnb-test.json';

const Root: React.FC = () => (
  <>
  <Composition id="Avatar" component={Avatar} width={1080} height={1080} fps={30} durationInFrames={1} />
  <Composition
    id="Video"
    component={Video}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={totalFrames(sample as Storyboard)}
    defaultProps={{storyboard: sample as Storyboard}}
    calculateMetadata={({props}) => ({durationInFrames: totalFrames(props.storyboard), fps: props.storyboard.fps})}
  />
  </>
);

registerRoot(Root);
