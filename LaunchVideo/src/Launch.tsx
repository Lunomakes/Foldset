import { AbsoluteFill, Html5Audio, Sequence, staticFile } from 'remotion';
import { ACT } from './timeline';
import { Act1Chaos } from './acts/Act1Chaos';
import { Act2Mark } from './acts/Act2Mark';
import { Act3App } from './acts/Act3App';
import { Act4Create } from './acts/Act4Create';
import { Act5Features } from './acts/Act5Features';
import { Act6End } from './acts/Act6End';

// The film. Acts hand off on exact frames; each seam is a designed match.
export const Launch: React.FC<{ withAudio?: boolean }> = ({ withAudio = false }) => (
  <AbsoluteFill style={{ background: '#fff' }}>
    <Sequence from={ACT.chaos.from} durationInFrames={ACT.chaos.dur} name="1 · 又一堆文件夹">
      <Act1Chaos />
    </Sequence>
    <Sequence from={ACT.mark.from} durationInFrames={ACT.mark.dur} name="2 · Mark">
      <Act2Mark />
    </Sequence>
    <Sequence from={ACT.app.from} durationInFrames={ACT.app.dur} name="3 · App">
      <Act3App />
    </Sequence>
    <Sequence from={ACT.create.from} durationInFrames={ACT.create.dur} name="4 · 创建">
      <Act4Create />
    </Sequence>
    <Sequence from={ACT.feat.from} durationInFrames={ACT.feat.dur} name="5 · 功能">
      <Act5Features />
    </Sequence>
    <Sequence from={ACT.end.from} durationInFrames={ACT.end.dur} name="6 · 结尾">
      <Act6End />
    </Sequence>
    {withAudio && <Html5Audio src={staticFile('audio/soundtrack.wav')} />}
  </AbsoluteFill>
);
