import React from 'react';
import { Composition } from 'remotion';
import { z } from 'zod';
import timelineActiveRaw from './generated/timeline.json';
import timelinePart1Raw from './generated/timeline_part1.json';
import timelinePart2Raw from './generated/timeline_part2.json';
import timelinePart3Raw from './generated/timeline_part3.json';
import timelinePart4Raw from './generated/timeline_part4.json';
import timelineOneshotTimestopRaw from './generated/timeline_oneshot_timestop.json';
import timelineOneshot10MiliarRaw from './generated/timeline_oneshot_10miliar.json';
import timelineOneshotXRayRaw from './generated/timeline_oneshot_tembus_pandang.json';
import timelineOneshotWapresRaw from './generated/timeline_oneshot_wapres.json';
import timelineOneshotSaljuRaw from './generated/timeline_oneshot_salju_indonesia.json';
import timelineOneshotKucingRaw from './generated/timeline_oneshot_kucing_hilang.json';
import timelineOneshotLompatJawaRaw from './generated/timeline_oneshot_lompat_jawa.json';
import timelineOneshotBelokKiriRaw from './generated/timeline_oneshot_belok_kiri.json';
import timelineOneshotPowerbankRaw from './generated/timeline_oneshot_powerbank_loop.json';
import timelineCowoPart1Raw from './generated/timeline_cowo_sendiri_part1.json';
import timelineCowoPart2Raw from './generated/timeline_cowo_sendiri_part2.json';
import timelineCowoPart3Raw from './generated/timeline_cowo_sendiri_part3.json';
import timelineCowoPart4Raw from './generated/timeline_cowo_sendiri_part4.json';
import { TimelineData } from './types';
import { HachikoStickmanShort } from './HachikoStickmanShort';
import {
  SkillReelComposition,
  skillReelSchema,
} from './components/SkillReelComposition';
import {
  StickmanPulauNegara,
  stickmanPulauNegaraSchema,
} from './components/StickmanPulauNegara';
import {
  StickmanMlbbRankGaji,
  stickmanMlbbRankGajiSchema,
} from './components/StickmanMlbbRankGaji';
import {
  StickmanMlbbRoleDunia,
  stickmanMlbbRoleDuniaSchema,
} from './components/StickmanMlbbRoleDunia';
import {
  StickmanBebanHutang,
  stickmanBebanHutangSchema,
} from './components/StickmanBebanHutang';
import {
  JalanBerlubangReel,
  jalanBerlubangSchema,
} from './components/JalanBerlubangReel';
import {
  Saldo10MiliarReel,
  saldo10MiliarSchema,
} from './components/Saldo10MiliarReel';
import { OneShotXRayFull9x16 } from './components/OneShotXRayFull9x16';
import { OneShotWapresFull9x16 } from './components/OneShotWapresFull9x16';
import { OneShotSalju9x16 } from './components/OneShotSalju9x16';
import { OneShotKucing9x16 } from './components/OneShotKucing9x16';
import { OneShotLompatJawa9x16 } from './components/OneShotLompatJawa9x16';
import { OneShotBelokKiri9x16 } from './components/OneShotBelokKiri9x16';
import { OneShotPowerbank9x16 } from './components/OneShotPowerbank9x16';
import {
  OneShotBerhentiinWaktu,
  OneShotBerhentiinWaktuPreviewC1,
} from './components/OneShotBerhentiinWaktu';
import timelineBerhentiinWaktuRaw from './generated/timeline_berhentiin_waktu_10menit.json';
import { SKILL_PRODUCTIONS, SkillProductionEntry } from './productions/registry';
import {
  CharacterShowcase,
  FullSeries16x9,
  Master16x9,
  Part2AssetShowcase,
  Part3AssetShowcase,
  Part4AssetShowcase,
  StudioOptions,
  TikTok9x16,
  computeCombinedDuration,
} from './MainVideo';

const timelineActive = timelineActiveRaw as unknown as TimelineData;
const timelinePart1 = timelinePart1Raw as unknown as TimelineData;
const timelinePart2 = timelinePart2Raw as unknown as TimelineData;
const timelinePart3 = timelinePart3Raw as unknown as TimelineData;
const timelinePart4 = timelinePart4Raw as unknown as TimelineData;
const timelineOneshotTimestop = timelineOneshotTimestopRaw as unknown as TimelineData;
const timelineOneshot10Miliar = timelineOneshot10MiliarRaw as unknown as TimelineData;
const timelineOneshotXRay = timelineOneshotXRayRaw as unknown as TimelineData;
const timelineOneshotWapres = timelineOneshotWapresRaw as unknown as TimelineData;
const timelineOneshotSalju = timelineOneshotSaljuRaw as unknown as TimelineData;
const timelineOneshotKucing = timelineOneshotKucingRaw as unknown as TimelineData;
const timelineOneshotLompatJawa = timelineOneshotLompatJawaRaw as unknown as TimelineData;
const timelineOneshotBelokKiri = timelineOneshotBelokKiriRaw as unknown as TimelineData;
const timelineOneshotPowerbank = timelineOneshotPowerbankRaw as unknown as TimelineData;
const timelineCowoPart1 = timelineCowoPart1Raw as unknown as TimelineData;
const timelineCowoPart2 = timelineCowoPart2Raw as unknown as TimelineData;
const timelineCowoPart3 = timelineCowoPart3Raw as unknown as TimelineData;
const timelineCowoPart4 = timelineCowoPart4Raw as unknown as TimelineData;

const COWO_CHAPTERS: { partNum: number; timeline: TimelineData }[] = [
  { partNum: 1, timeline: timelineCowoPart1 },
  { partNum: 2, timeline: timelineCowoPart2 },
  { partNum: 3, timeline: timelineCowoPart3 },
  { partNum: 4, timeline: timelineCowoPart4 },
];

const ONESHOTS: { idPrefix: string; timeline: TimelineData }[] = [
  { idPrefix: 'OneshotTimestop', timeline: timelineOneshotTimestop },
  { idPrefix: 'Oneshot10Miliar', timeline: timelineOneshot10Miliar },
];

const CHAPTERS: { partNum: number; timeline: TimelineData }[] = [
  { partNum: 1, timeline: timelinePart1 },
  { partNum: 2, timeline: timelinePart2 },
  { partNum: 3, timeline: timelinePart3 },
  { partNum: 4, timeline: timelinePart4 },
];

export const studioSchema = z.object({
  characterPreset: z.enum([
    'mc_adit',
    'mc_raka',
    'npc_dodi',
    'mc_elder',
    'npc_rekan_bisnis',
    'npc_woman_casual',
    'npc_woman_exec',
    'npc_woman_village',
  ]),
  rakaStage: z
    .enum(['auto', 'c1_gamer', 'c2_sultan', 'c3_overwhelmed', 'c4_philosopher'])
    .optional(),
  artStyle: z.enum(['ghibli_cel', '3d_wannabe', 'neutral']),
  showHud: z.boolean(),
  showSubtitles: z.boolean(),
  enableLighting: z.boolean(),
});

const defaultStudioProps: z.infer<typeof studioSchema> = {
  characterPreset: 'mc_adit',
  artStyle: '3d_wannabe',
  showHud: true,
  showSubtitles: true,
  enableLighting: true,
};

const makeMasterComponent =
  (tl: TimelineData): React.FC<StudioOptions> =>
  (props) =>
    <Master16x9 {...props} timeline={tl} />;

const makeTikTokComponent =
  (tl: TimelineData): React.FC<StudioOptions> =>
  (props) =>
    <TikTok9x16 {...props} timeline={tl} />;

const activeTimelines = CHAPTERS.map((c) => c.timeline).filter((t) => t.scenes.length > 0);
const FullSeriesComponent: React.FC<StudioOptions> = (props) => (
  <FullSeries16x9 {...props} timelines={activeTimelines} />
);

const makeSkillReelComponent =
  (prod: SkillProductionEntry): React.FC<{ showSubtitles: boolean }> =>
  ({ showSubtitles }) => (
    <SkillReelComposition
      videoPath={prod.videoPath ?? ''}
      audioPath={prod.audioPath}
      subtitles={prod.subtitles}
      words={prod.words}
      showSubtitles={showSubtitles}
    />
  );

export const RemotionRoot: React.FC = () => {
  const fullSeriesDuration = computeCombinedDuration(activeTimelines);
  const fullSeriesFps = activeTimelines[0]?.fps ?? 30;

  return (
    <>
      {CHAPTERS.filter(({ timeline }) => timeline.scenes.length > 0).map(
        ({ partNum, timeline }) => {
          const defaultPreset =
            timeline.defaultCharacter === 'mc_elder' || timeline.defaultCharacter === 'npc_dodi'
              ? timeline.defaultCharacter
              : 'mc_adit';
          const partDefaultProps: z.infer<typeof studioSchema> = {
            ...defaultStudioProps,
            characterPreset: defaultPreset,
          };

          return (
            <React.Fragment key={`part_${partNum}`}>
              <Composition
                id={`Part${partNum}-TikTok9x16`}
                component={makeTikTokComponent(timeline)}
                schema={studioSchema}
                defaultProps={partDefaultProps}
                durationInFrames={timeline.totalDurationInFrames}
                fps={timeline.fps}
                width={1080}
                height={1920}
              />
              <Composition
                id={`Part${partNum}-Master16x9`}
                component={makeMasterComponent(timeline)}
                schema={studioSchema}
                defaultProps={partDefaultProps}
                durationInFrames={timeline.totalDurationInFrames}
                fps={timeline.fps}
                width={1920}
                height={1080}
              />
            </React.Fragment>
          );
        }
      )}

      {/* Cowo Sendiri di Dunia Ini (4 Chapters · A8 Ghibli + HUD last_man) */}
      {COWO_CHAPTERS.map(({ partNum, timeline }) => {
        const cowoDefaultProps: z.infer<typeof studioSchema> = {
          ...defaultStudioProps,
          characterPreset: 'mc_raka',
          artStyle: 'ghibli_cel',
        };
        return (
          <React.Fragment key={`cowo_part_${partNum}`}>
            <Composition
              id={`CowoSendiriPart${partNum}-9x16`}
              component={makeTikTokComponent(timeline)}
              schema={studioSchema}
              defaultProps={cowoDefaultProps}
              durationInFrames={Math.max(1, timeline.totalDurationInFrames || 300)}
              fps={timeline.fps || 30}
              width={1080}
              height={1920}
            />
            <Composition
              id={`CowoSendiriPart${partNum}-16x9`}
              component={makeMasterComponent(timeline)}
              schema={studioSchema}
              defaultProps={cowoDefaultProps}
              durationInFrames={Math.max(1, timeline.totalDurationInFrames || 300)}
              fps={timeline.fps || 30}
              width={1920}
              height={1080}
            />
          </React.Fragment>
        );
      })}

      {/* Oneshot Stories */}
      {ONESHOTS.filter(({ timeline }) => timeline.scenes.length > 0).map(
        ({ idPrefix, timeline }) => {
          const defaultPreset =
            timeline.defaultCharacter === 'mc_elder' || timeline.defaultCharacter === 'npc_dodi'
              ? timeline.defaultCharacter
              : 'mc_adit';
          const oneshotDefaultProps: z.infer<typeof studioSchema> = {
            ...defaultStudioProps,
            characterPreset: defaultPreset,
          };

          return (
            <React.Fragment key={idPrefix}>
              <Composition
                id={`${idPrefix}-TikTok9x16`}
                component={makeTikTokComponent(timeline)}
                schema={studioSchema}
                defaultProps={oneshotDefaultProps}
                durationInFrames={timeline.totalDurationInFrames}
                fps={timeline.fps}
                width={1080}
                height={1920}
              />
              <Composition
                id={`${idPrefix}-Master16x9`}
                component={makeMasterComponent(timeline)}
                schema={studioSchema}
                defaultProps={oneshotDefaultProps}
                durationInFrames={timeline.totalDurationInFrames}
                fps={timeline.fps}
                width={1920}
                height={1080}
              />
            </React.Fragment>
          );
        }
      )}

      {/* Oneshot X-Ray Vision (A8 Ghibli + X-Ray Cuan) */}
      <Composition
        id="OneShotXRay9x16"
        component={makeTikTokComponent(timelineOneshotXRay)}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset: 'mc_adit',
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotXRay.totalDurationInFrames || 300)}
        fps={timelineOneshotXRay.fps || 30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OneShotXRay16x9"
        component={makeMasterComponent(timelineOneshotXRay)}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset: 'mc_adit',
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotXRay.totalDurationInFrames || 300)}
        fps={timelineOneshotXRay.fps || 30}
        width={1920}
        height={1080}
      />
      <Composition
        id="OneShotXRay-Full9x16"
        component={OneShotXRayFull9x16}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset: 'mc_adit',
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotXRay.totalDurationInFrames || 300)}
        fps={timelineOneshotXRay.fps || 30}
        width={1080}
        height={1920}
      />

      {/* Oneshot Wapres (A8 Ghibli + HUD wapres_status) */}
      <Composition
        id="OneShotWapres9x16"
        component={makeTikTokComponent(timelineOneshotWapres)}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset: 'mc_adit',
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotWapres.totalDurationInFrames || 300)}
        fps={timelineOneshotWapres.fps || 30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OneShotWapres16x9"
        component={makeMasterComponent(timelineOneshotWapres)}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset: 'mc_adit',
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotWapres.totalDurationInFrames || 300)}
        fps={timelineOneshotWapres.fps || 30}
        width={1920}
        height={1080}
      />
      <Composition
        id="OneShotWapres-Full9x16"
        component={OneShotWapresFull9x16}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset: 'mc_adit',
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotWapres.totalDurationInFrames || 300)}
        fps={timelineOneshotWapres.fps || 30}
        width={1080}
        height={1920}
      />

      {/* Oneshot Indonesia Turun Salju 1 Bulan (Full-Screen 9:16 A8 Ghibli + Snow HUD) */}
      <Composition
        id="OneShotSalju9x16"
        component={OneShotSalju9x16}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset: 'mc_adit',
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotSalju.totalDurationInFrames || 300)}
        fps={timelineOneshotSalju.fps || 30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OneShotSalju16x9"
        component={makeMasterComponent(timelineOneshotSalju)}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset: 'mc_adit',
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotSalju.totalDurationInFrames || 300)}
        fps={timelineOneshotSalju.fps || 30}
        width={1920}
        height={1080}
      />

      {/* Oneshot Semua Kucing Hilang dari Dunia (Full-Screen 9:16 A4 Cozy Storytelling + No-Character) */}
      <Composition
        id="OneShotKucing9x16"
        component={OneShotKucing9x16}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotKucing.totalDurationInFrames || 300)}
        fps={timelineOneshotKucing.fps || 30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OneShotKucing16x9"
        component={makeMasterComponent(timelineOneshotKucing)}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotKucing.totalDurationInFrames || 300)}
        fps={timelineOneshotKucing.fps || 30}
        width={1920}
        height={1080}
      />

      {/* Oneshot 280 Juta Orang Lompat Barengan Geser Pulau Jawa (Full-Screen 9:16 A8 Ghibli + Jump Physics) */}
      <Composition
        id="OneShotLompatJawa9x16"
        component={OneShotLompatJawa9x16}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset: 'mc_adit',
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotLompatJawa.totalDurationInFrames || 300)}
        fps={timelineOneshotLompatJawa.fps || 30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OneShotLompatJawa16x9"
        component={makeMasterComponent(timelineOneshotLompatJawa)}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset: 'mc_adit',
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotLompatJawa.totalDurationInFrames || 300)}
        fps={timelineOneshotLompatJawa.fps || 30}
        width={1920}
        height={1080}
      />

      {/* Oneshot Dewa Belok Kiri (Full-Screen 9:16 A8 Ghibli x Brain Rot Aura FX) */}
      <Composition
        id="OneShotBelokKiri9x16"
        component={OneShotBelokKiri9x16}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset: 'mc_adit',
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotBelokKiri.totalDurationInFrames || 300)}
        fps={timelineOneshotBelokKiri.fps || 30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OneShotBelokKiri16x9"
        component={makeMasterComponent(timelineOneshotBelokKiri)}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset: 'mc_adit',
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotBelokKiri.totalDurationInFrames || 300)}
        fps={timelineOneshotBelokKiri.fps || 30}
        width={1920}
        height={1080}
      />

      {/* Oneshot Dua Powerbank Saling Ngecas (7 Scene Full-Screen 9:16 A8 Ghibli Tabletop, 100% Tanpa Karakter) */}
      <Composition
        id="OneShotPowerbank9x16"
        component={OneShotPowerbank9x16}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotPowerbank.totalDurationInFrames || 300)}
        fps={timelineOneshotPowerbank.fps || 30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OneShotPowerbank16x9"
        component={makeMasterComponent(timelineOneshotPowerbank)}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          artStyle: 'ghibli_cel',
        }}
        durationInFrames={Math.max(1, timelineOneshotPowerbank.totalDurationInFrames || 300)}
        fps={timelineOneshotPowerbank.fps || 30}
        width={1920}
        height={1080}
      />

      {/* Oneshot Berhentiin Waktu 10 Menit/Hari (14 Scene Three.js A8 Ghibli 9:16 + Preview C1) */}
      <Composition
        id="OneShotBerhentiinWaktuPreviewC1"
        component={OneShotBerhentiinWaktuPreviewC1}
        durationInFrames={
          timelineBerhentiinWaktuRaw.scenes[2]?.endFrame || 515
        }
        fps={timelineBerhentiinWaktuRaw.fps || 30}
        width={540}
        height={960}
      />
      <Composition
        id="OneShotBerhentiinWaktu9x16"
        component={OneShotBerhentiinWaktu}
        durationInFrames={timelineBerhentiinWaktuRaw.totalDurationInFrames || 3714}
        fps={timelineBerhentiinWaktuRaw.fps || 30}
        width={1080}
        height={1920}
      />

      {/* Full Series Combined 16:9 for YouTube (Part 1-4 active chapters) */}
      <Composition
        id="FullSeries-YouTube16x9"
        component={FullSeriesComponent}
        schema={studioSchema}
        defaultProps={defaultStudioProps}
        durationInFrames={fullSeriesDuration}
        fps={fullSeriesFps}
        width={1920}
        height={1080}
      />

      {/* Active Story Compositions (reads src/generated/timeline.json) */}
      <Composition
        id="TikTok9x16"
        component={makeTikTokComponent(timelineActive)}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset:
            timelineActive.defaultCharacter === 'mc_elder' ||
            timelineActive.defaultCharacter === 'npc_dodi'
              ? timelineActive.defaultCharacter
              : 'mc_adit',
        }}
        durationInFrames={timelineActive.totalDurationInFrames}
        fps={timelineActive.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="Master16x9"
        component={makeMasterComponent(timelineActive)}
        schema={studioSchema}
        defaultProps={{
          ...defaultStudioProps,
          characterPreset:
            timelineActive.defaultCharacter === 'mc_elder' ||
            timelineActive.defaultCharacter === 'npc_dodi'
              ? timelineActive.defaultCharacter
              : 'mc_adit',
        }}
        durationInFrames={timelineActive.totalDurationInFrames}
        fps={timelineActive.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="CharacterShowcase"
        component={CharacterShowcase}
        schema={studioSchema}
        defaultProps={{ ...defaultStudioProps, rakaStage: 'auto', artStyle: 'ghibli_cel' }}
        durationInFrames={176}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Part2-AssetShowcase"
        component={Part2AssetShowcase}
        schema={studioSchema}
        defaultProps={defaultStudioProps}
        durationInFrames={270}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Part3-AssetShowcase"
        component={Part3AssetShowcase}
        schema={studioSchema}
        defaultProps={defaultStudioProps}
        durationInFrames={252}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Part4-AssetShowcase"
        component={Part4AssetShowcase}
        schema={studioSchema}
        defaultProps={{ ...defaultStudioProps, characterPreset: 'mc_elder' }}
        durationInFrames={225}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="HachikoStickmanShort"
        component={HachikoStickmanShort}
        durationInFrames={804}
        fps={30}
        width={1080}
        height={1920}
      />
      {SKILL_PRODUCTIONS.map((prod) =>
        prod.renderMode === 'native' && prod.id === 'Stickman-PulauNegara' ? (
          <Composition
            key={prod.id}
            id={prod.id}
            component={StickmanPulauNegara}
            schema={stickmanPulauNegaraSchema}
            defaultProps={{
              showSubtitles: true,
              showTitle: true,
              enableLighting: true,
            }}
            durationInFrames={prod.durationInFrames}
            fps={prod.fps}
            width={prod.width}
            height={prod.height}
          />
        ) : prod.renderMode === 'native' && prod.id === 'Stickman-MlbbRankGaji' ? (
          <Composition
            key={prod.id}
            id={prod.id}
            component={StickmanMlbbRankGaji}
            schema={stickmanMlbbRankGajiSchema}
            defaultProps={{
              showSubtitles: true,
              enablePaperGrain: true,
            }}
            durationInFrames={prod.durationInFrames}
            fps={prod.fps}
            width={prod.width}
            height={prod.height}
          />
        ) : prod.renderMode === 'native' && prod.id === 'Stickman-MlbbRoleDunia' ? (
          <Composition
            key={prod.id}
            id={prod.id}
            component={StickmanMlbbRoleDunia}
            schema={stickmanMlbbRoleDuniaSchema}
            defaultProps={{
              showSubtitles: true,
              showHud: true,
              enablePaperGrain: true,
            }}
            durationInFrames={prod.durationInFrames}
            fps={prod.fps}
            width={prod.width}
            height={prod.height}
          />
        ) : prod.renderMode === 'native' && prod.id === 'Animation-JalanBerlubang' ? (
          <Composition
            key={prod.id}
            id={prod.id}
            component={JalanBerlubangReel}
            schema={jalanBerlubangSchema}
            defaultProps={{
              showSubtitles: true,
            }}
            durationInFrames={prod.durationInFrames}
            fps={prod.fps}
            width={prod.width}
            height={prod.height}
          />
        ) : prod.renderMode === 'native' && prod.id === 'Animation-Saldo10Miliar' ? (
          <Composition
            key={prod.id}
            id={prod.id}
            component={Saldo10MiliarReel}
            schema={saldo10MiliarSchema}
            defaultProps={{
              showSubtitles: true,
            }}
            durationInFrames={prod.durationInFrames}
            fps={prod.fps}
            width={prod.width}
            height={prod.height}
          />
        ) : prod.renderMode === 'native' && prod.id === 'Stickman-BebanHutang' ? (
          <Composition
            key={prod.id}
            id={prod.id}
            component={StickmanBebanHutang}
            schema={stickmanBebanHutangSchema}
            defaultProps={{
              showSubtitles: true,
              showHud: true,
              enablePaperGrain: true,
            }}
            durationInFrames={prod.durationInFrames}
            fps={prod.fps}
            width={prod.width}
            height={prod.height}
          />
        ) : (
          <Composition
            key={prod.id}
            id={prod.id}
            component={makeSkillReelComponent(prod)}
            schema={skillReelSchema}
            defaultProps={{
              showSubtitles: true,
            }}
            durationInFrames={prod.durationInFrames}
            fps={prod.fps}
            width={prod.width}
            height={prod.height}
          />
        )
      )}
    </>
  );
};
