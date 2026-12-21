import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Video} from './Video';
import {Avatar} from './Avatar';
import {AvatarA, AvatarB, AvatarC, AvatarC2, AvatarD} from './AvatarOptions';
import {totalFrames, type Storyboard} from './storyboard';
import sample from '../stories/airbnb-test.json';
import {Planche} from './Planche';
import {NOMS_MOTIFS} from './three/motifs';

const Root: React.FC = () => (
  <>
  <Composition id="Avatar" component={Avatar} width={1080} height={1080} fps={30} durationInFrames={1} />
  <Composition id="AvatarA" component={AvatarA} width={1080} height={1080} fps={30} durationInFrames={1} />
  <Composition id="AvatarB" component={AvatarB} width={1080} height={1080} fps={30} durationInFrames={1} />
  <Composition id="AvatarC" component={AvatarC} width={1080} height={1080} fps={30} durationInFrames={1} />
  <Composition id="AvatarC2" component={AvatarC2} width={1080} height={1080} fps={30} durationInFrames={1} />
  <Composition id="AvatarD" component={AvatarD} width={1080} height={1080} fps={30} durationInFrames={1} />
  <Composition id="Planche" component={Planche} width={1080} height={1920} fps={30} durationInFrames={NOMS_MOTIFS.length} />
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
