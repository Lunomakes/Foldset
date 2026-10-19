import { Composition, Folder, Still } from 'remotion';
import { CARD_H, CARD_W, ChainCard } from './social/ChainCard';
import { EN, ZH } from './social/content';
import { POSTERS } from './social/posters';
import { PH, PW } from './social/glass';
import { AppLab } from './AppLab';
import { Launch } from './Launch';
import { LaunchSub, subMetadata } from './LaunchSub';
import { FPS, H, TOTAL, W } from './timeline';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Launch" component={Launch} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ withAudio: false }} />
    <Composition id="LaunchSub" component={LaunchSub} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ groups: [] as number[] }} calculateMetadata={subMetadata} />
    <Folder name="Posters">
      {POSTERS.map((C, i) => (
        <Still key={i} id={`poster-zh-${i}`} component={C} width={PW} height={PH} />
      ))}
    </Folder>
    <Folder name="Social">
      {(['zh', 'en'] as const).flatMap((lang) =>
        (lang === 'zh' ? ZH : EN).map((d, i) => (
          <Still key={`${lang}-${i}`} id={`card-${lang}-${i + 1}`} component={ChainCard} width={CARD_W} height={CARD_H} defaultProps={{ d, index: i + 1, total: 6, lang }} />
        )),
      )}
    </Folder>
    <Folder name="Lab">
      <Composition id="AppLab" component={AppLab} durationInFrames={1} fps={FPS} width={W} height={H} />
    </Folder>
  </>
);
