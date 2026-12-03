export interface WordStamp {
  text: string;
  startSec: number;
  endSec: number;
}

export type CharacterMood =
  | 'neutral'
  | 'happy'
  | 'shock'
  | 'worried'
  | 'disgusted'
  | 'smirk'
  | 'panic';

export type CharacterAgeStage =
  | 'part1'
  | 'year2_5'
  | 'part2'
  | 'prime_32'
  | 'part3_prime'
  | 'elder_72'
  | 'part3_elder'
  | 'elder_92'
  | 'part4_final';

export type CharacterPose =
  | 'idle'
  | 'walk'
  | 'phone_check'
  | 'celebrate'
  | 'panic'
  | 'cover_nose'
  | 'hold_solar'
  | 'wake_shock_bed'
  | 'rush_dress'
  | 'look_around'
  | 'confused_shrug'
  | 'carry_shopping'
  | 'relax_luxury'
  | 'turn_faucet'
  | 'cautious_retreat'
  | 'carry_box'
  | 'write_journal'
  | 'car_panic'
  | 'inspect_fuel'
  | 'smirk'
  | 'ride_bike'
  | 'inspect_can'
  | 'farming_hoe'
  | 'read_book'
  | 'hallucinate_head'
  | 'workout_dumbbell'
  | 'brush_teeth'
  | 'pet_dog'
  | 'cut_metal_hurt'
  | 'hold_medicine'
  | 'thumbs_up'
  | 'flex_healthy'
  | 'fishing_river'
  | 'hold_handrail'
  | 'try_glasses'
  | 'carry_new_solar'
  | 'sit_journals'
  | 'walk_cane'
  | 'seal_steel_box'
  | 'peaceful_chair'
  | 'wave'
  | 'finger_snap'
  | 'point_camera'
  | 'phone_rich'
  | 'throw_lanyard'
  | 'shock_price'
  | 'hold_worthless_cash'
  | 'hold_passbook';

export type CharacterOutfit =
  | 'sleepwear'
  | 'casual_hoodie'
  | 'casual_tee'
  | 'smart_shirt'
  | 'work_rush'
  | 'survival_tee'
  | 'survival_jacket'
  | 'outdoor_vest'
  | 'elder_cardigan';

export type CharacterView = 'front' | 'side' | 'back';

export type EntranceType = 'none' | 'slide_left' | 'slide_right' | 'pop_up';

export type PhoneScreenMode = 'default' | 'centang_satu' | 'no_service' | 'flashlight_dim';

export interface CharacterAppearance {
  id: string;
  displayName: string;
  skinLight: string;
  skinMid: string;
  skinShadow: string;
  blush: string;
  hairBase: string;
  hairHighlight: string;
  hairStyle: 'messy_asian' | 'short_crop';
  eyeColor: string;
  hoodieLight: string;
  hoodieMid: string;
  hoodieShadow: string;
  drawstringColor: string;
  pantsLight: string;
  pantsMid: string;
  pantsShadow: string;
  cuffColor: string;
  shoeColor: string;
  soleColor: string;
  glasses?: boolean;
}

export interface MidShotSpec {
  atProgress: number;
  zoomTo: number;
  panXTo: number;
  panYTo?: number;
  tiltDeg?: number;
  shakeIntensity?: number;
  dofBlurBg?: number;
}

export interface ShotSpec {
  zoomFrom: number;
  zoomTo: number;
  panXFrom: number;
  panXTo: number;
  panYFrom?: number;
  panYTo?: number;
  tiltDeg?: number;
  shakeIntensity?: number;
  dofBlurBg?: number;
  midShot?: MidShotSpec;
}

export interface ActorMidChange {
  atProgress: number;
  pose?: CharacterPose;
  mood?: CharacterMood;
  outfit?: CharacterOutfit;
  ageStage?: CharacterAgeStage;
  glasses?: boolean;
  view?: CharacterView;
  facing?: 1 | -1;
  lookX?: number;
  lookY?: number;
  whiteStreak?: boolean;
}

export interface ActorState {
  characterId?: string;
  ageStage?: CharacterAgeStage;
  propVariant?: 'logistics' | 'books' | 'thumbs_up';
  glasses?: boolean;
  whiteStreak?: boolean;
  view: CharacterView;
  facing: 1 | -1;
  x: number;
  y: number;
  moveToX?: number;
  moveToY?: number;
  scale?: number;
  mood: CharacterMood;
  pose: CharacterPose;
  outfit?: CharacterOutfit;
  phoneScreen?: PhoneScreenMode;
  lookX?: number;
  lookY?: number;
  beardLevel?: 0 | 1 | 2 | 3;
  entrance?: EntranceType;
  midChange?: ActorMidChange;
}

export type DogPose =
  | 'shiver_puppy'
  | 'eat_bowl'
  | 'sit_happy'
  | 'walk_beside'
  | 'bark_alert'
  | 'rest_knee';

export type DogLifeStage = 'puppy' | 'adult';

export interface DogMidChange {
  atProgress: number;
  pose?: DogPose;
  mood?: 'scared' | 'happy' | 'alert' | 'neutral';
  facing?: 1 | -1;
  earState?: 'down' | 'up' | 'alert';
  tailWagSpeed?: number;
}

export interface DogState {
  visible?: boolean;
  x: number;
  y: number;
  moveToX?: number;
  moveToY?: number;
  scale?: number;
  facing?: 1 | -1;
  pose: DogPose;
  stage?: DogLifeStage;
  mood?: 'scared' | 'happy' | 'alert' | 'neutral';
  earState?: 'down' | 'up' | 'alert';
  tailWagSpeed?: number;
  hasCollar?: boolean;
  zOrder?: 'front' | 'behind';
  entrance?: EntranceType;
  midChange?: DogMidChange;
}

export interface InfoCardSpec {
  header?: string;
  lines: string[];
  tone?: 'warning' | 'danger' | 'info';
}

export interface SfxEvent {
  file: string;
  delayFrames?: number;
  atProgress?: number;
  volume?: number;
}

export interface InflationHudSpec {
  saldo: string;
  noodlePrice: string;
  status: 'normal' | 'warning' | 'hyper' | 'barter';
}

export interface FloatingLabelSpec {
  text: string;
  color: 'gold' | 'danger' | 'neutral' | 'gray';
  x?: number;
  y?: number;
}

export interface DialogueItem {
  text: string;
  voice?: string;
  rate?: string;
  pitch?: string;
  audioFile: string;
  sfx?: string | null;
  sfxEvents?: SfxEvent[];
  startFrame: number;
  durationInFrames: number;
  durationSec: number;
  words: WordStamp[];
  shot: ShotSpec;
  actor?: ActorState;
  npc?: ActorState;
  dog?: DogState;
  hud?: Partial<HudState>;
  inflationHud?: Partial<InflationHudSpec>;
  floatingLabel?: FloatingLabelSpec;
  infoCard?: InfoCardSpec;
}

export interface HudState {
  age: number;
  ageText?: string;
  phys: number;
  mental: number;
  power: boolean;
  mode?: 'survival' | 'population_zero' | 'fade_to_zero' | 'timestop' | 'inflation';
  statusText?: 'NORMAL' | 'FROZEN';
  quotaText?: string;
  calmMode?: boolean;
}

export interface TimeStopSpec {
  mode: 'none' | 'activate' | 'frozen' | 'resume';
  triggerFrame?: number;
}

export interface TimeCounterSpec {
  fromYear: number;
  toYear: number;
  atBeat?: number;
}

export interface TimelapseCounterSpec {
  fromYear: number;
  toYear: number;
  subtitle?: string;
  showMilestones?: boolean;
}

export interface OpticalFocusSpec {
  enabled?: boolean;
  targetDiopter?: '+2.5' | '+3.0';
  journalTitle?: string;
  journalLines?: string[];
}

export interface LightingSpec {
  ambientTint?: string;
  rimColor?: string;
  godRays?: boolean;
  flickerBlackout?: boolean;
  singleFlickerAtBeat?: number;
  orangeWindowAtBeat?: number;
  explosionFlash?: boolean;
  injuryFlash?: boolean;
  hallucinationPulse?: boolean;
  sunsetGlow?: boolean;
  twilightFade?: boolean;
  vignette?: number;
}

export interface InfographicSpec {
  title: string;
  ruleBanner?: string;
  goodTitle: string;
  goodItems: string[];
  badTitle: string;
  badItems: string[];
  activeBeats?: number[];
}

export type ParticlePreset =
  | 'none'
  | 'dust'
  | 'sparkles'
  | 'sparks'
  | 'spores'
  | 'fireflies'
  | 'embers'
  | 'rain'
  | 'glass'
  | 'meteors'
  | 'water_rush'
  | 'money_bills';

export type SceneTransitionType = 'slide' | 'fade' | 'wipe' | 'blackout' | 'shock_cut';

export type TransitionDirection = 'from-right' | 'from-left' | 'from-top' | 'from-bottom';

export interface EndCardSpec {
  title: string;
  subtitle: string;
  variant?: 'cliffhanger' | 'finale';
  badge?: string;
}

export interface SceneItem {
  id: string;
  background: string;
  timeBadge: string;
  timeBadgeBeat2?: string;
  timeCounter?: TimeCounterSpec;
  timelapseCounter?: TimelapseCounterSpec;
  hideHud?: boolean;
  bgm?: string;
  bgmBeat2?: string;
  bgmFadeOut?: boolean;
  transition?: SceneTransitionType;
  transitionDirection?: TransitionDirection;
  transitionFrames?: number;
  whipPanBlur?: boolean;
  exitSfx?: string;
  tailPadFrames?: number;
  particles?: ParticlePreset;
  lighting?: LightingSpec;
  hud: HudState;
  inflationHud?: InflationHudSpec;
  floatingLabel?: FloatingLabelSpec;
  floatingLabelBeat2?: FloatingLabelSpec;
  npcFloatingLabel?: FloatingLabelSpec;
  infographic?: InfographicSpec;
  opticalFocus?: OpticalFocusSpec;
  endCard?: EndCardSpec;
  timeStop?: TimeStopSpec;
  freezeNpc?: boolean;
  snapFrame?: number;
  durationInFrames: number;
  dialogues: DialogueItem[];
}

export interface TimelineData {
  seriesTitle: string;
  partLabel: string;
  ctaText?: string;
  brandHandle?: string;
  hudMode?: 'survival' | 'timestop' | 'inflation';
  pacing?: string;
  fps: number;
  transitionFrames: number;
  defaultCharacter: string;
  totalDurationInFrames: number;
  totalDurationSec: number;
  scenes: SceneItem[];
}
