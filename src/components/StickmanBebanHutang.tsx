import React from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Series,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import timelineRaw from '../../productions/stickman/beban-hutang/timeline.json';
import wordsRaw from '../../productions/stickman/beban-hutang/audio/vo.words.json';
import {
  RoleB2SvgDefs,
  RoleHudSafeOverlay,
  RoleIvoryCaptions,
  RoleSubtitleCue,
  RoleWordStamp,
} from '../../productions/stickman/mlbb-role-dunia/assets/B2RolePaperWorld';
import { ROLE_B2_PALETTE } from '../../productions/stickman/mlbb-role-dunia/assets/rolePalette';
import {
  DebtScene01Hook,
  DebtScene02KecilVsBesar,
  DebtScene03EfekSosial,
  DebtScene04TekananMimpi,
  DebtScene05PelunasanLega,
  DebtScene06OutroCta,
  DebtSceneProps,
} from '../../productions/stickman/beban-hutang/assets/DebtScenes';

const TIMELINE = timelineRaw as {
  fps: number;
  totalDurationSec: number;
  totalDurationInFrames: number;
  scenes: {
    sceneId: string;
    startSec: number;
    endSec: number;
    durationSec: number;
    startFrame: number;
    durationInFrames: number;
  }[];
  subtitles: RoleSubtitleCue[];
};

const WORDS = wordsRaw as RoleWordStamp[];

export const stickmanBebanHutangSchema = z.object({
  showSubtitles: z.boolean().default(true),
  showHud: z.boolean().default(true),
  enablePaperGrain: z.boolean().default(true),
});

export type StickmanBebanHutangProps = z.infer<typeof stickmanBebanHutangSchema>;

const SCENE_MAP: Record<string, React.FC<DebtSceneProps>> = {
  s01_hook_kalung_hutang: DebtScene01Hook,
  s02_beban_kecil_vs_besar: DebtScene02KecilVsBesar,
  s03_efek_sosial_terlihat: DebtScene03EfekSosial,
  s04_tekanan_dan_keseimbangan: DebtScene04TekananMimpi,
  s05_pelunasan_dan_lega: DebtScene05PelunasanLega,
  s06_outro_cta: DebtScene06OutroCta,
};

export const StickmanBebanHutang: React.FC<StickmanBebanHutangProps> = ({
  showSubtitles = true,
  showHud = true,
  enablePaperGrain = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const [fontsLoaded, setFontsLoaded] = React.useState(false);
  React.useEffect(() => {
    const handle = delayRender('Load BebanHutang B2 fonts');
    Promise.all([
      new FontFace('RoleCaveat', `url(${staticFile('previews/stickman/beban-hutang/Caveat.ttf')})`).load(),
      new FontFace('RoleNoto', `url(${staticFile('previews/stickman/beban-hutang/NotoSans.ttf')})`).load(),
    ])
      .then((loaded) => {
        loaded.forEach((f) => (document.fonts as unknown as { add: (font: FontFace) => void }).add(f));
        setFontsLoaded(true);
        continueRender(handle);
      })
      .catch(() => {
        setFontsLoaded(true);
        continueRender(handle);
      });
  }, []);

  if (!fontsLoaded) return null;

  const isTalking = WORDS.some((w) => currentSec >= w.s - 0.04 && currentSec <= w.e + 0.05);
  const voiceDuck = isTalking ? 0.25 : 0.72;
  const baseBgm = 0.22;

  return (
    <AbsoluteFill style={{ backgroundColor: ROLE_B2_PALETTE.paperBg }}>
      <Series>
        {TIMELINE.scenes.map((scene) => {
          const SceneComp = SCENE_MAP[scene.sceneId] ?? DebtScene01Hook;
          return (
            <Series.Sequence key={scene.sceneId} durationInFrames={scene.durationInFrames}>
              <AbsoluteFill>
                <svg width="1080" height="1920" viewBox="0 0 1080 1920">
                  <RoleB2SvgDefs />
                  <SceneComp isTalking={isTalking} />
                </svg>
              </AbsoluteFill>
            </Series.Sequence>
          );
        })}
      </Series>

      {enablePaperGrain && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse at 50% 45%, rgba(250, 245, 232, 0) 64%, rgba(28, 37, 65, 0.08) 100%)',
            pointerEvents: 'none',
            zIndex: 35,
          }}
        />
      )}

      {showHud && (
        <RoleHudSafeOverlay
          topLeft="KALUNG HUTANG • @ANDAIKANMISALNYA"
          topRight="BEBAN FISIK: TERLIHAT"
          statusLevel="gold"
          showFloating={false}
        />
      )}

      <RoleIvoryCaptions
        cues={TIMELINE.subtitles}
        currentSec={currentSec}
        words={WORDS}
        enabled={showSubtitles}
      />

      <Audio src={staticFile('previews/stickman/beban-hutang/vo.wav')} volume={1.0} />
      <Audio
        src={staticFile('previews/stickman/beban-hutang/bgm_easy_lemon.wav')}
        volume={baseBgm * voiceDuck}
      />
    </AbsoluteFill>
  );
};
