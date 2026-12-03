import React from 'react';
import {Composition} from 'remotion';
import {Morris, MORRIS_SURE} from './bolumler/morris/Morris';

export const Root: React.FC = () => (
  <>
    <Composition id="Morris" component={Morris} durationInFrames={Math.round(MORRIS_SURE * 30)} fps={30} width={1920} height={1080} />
  </>
);
