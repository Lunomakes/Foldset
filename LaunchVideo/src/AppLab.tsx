import { AbsoluteFill } from 'remotion';
import { C } from './brand/tokens';
import { defaultState, FoldsetWindow } from './app/FoldsetWindow';

// The rebuilt app window on its own, for checking it against the SwiftUI source.
export const AppLab: React.FC = () => (
  <AbsoluteFill style={{ background: C.mist, alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ transform: 'scale(1.3)' }}>
      <FoldsetWindow s={defaultState()} />
    </div>
  </AbsoluteFill>
);
