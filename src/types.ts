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
  | 'panic'
  | 'deadpan';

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

export type CharacterStage =
  | 'c1_gamer'
  | 'c2_sultan'
  | 'c3_overwhelmed'
  | 'c4_philosopher';

export type CharacterArtStyle = 'ghibli_cel' | '3d_wannabe' | 'neutral';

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
  | 'hold_passbook'
  | 'swipe_reject'
  | 'hold_box'
  | 'arms_crossed'
  | 'raise_paddle'
  | 'push_folder'
  | 'offer_contract'
  | 'point_board'
  | 'freeze_spoon'
  | 'eating'
  | 'phone'
  | 'lean_forward'
  | 'sigh_slouch'
  | 'hold_cup'
  | 'show_ktp'
  | 'phone_choice'
  | 'look_up_shield_head'
  | 'hold_phone_selfie_then_shiver_hug'
  | 'wrapped_in_blanket_check_dead_phone'
  | 'twist_frozen_faucet_frustrated'
  | 'sling_backpack_point_camera'
  | 'warmup_stretch_point'
  | 'squat_ready_then_jump_high'
  | 'chill_sunglasses_coffee_cheers'
  | 'hold_lower_back_wince'
  | 'point_camera_hold_back_comedy'
  | 'turn_head_glowing_left_foot'
  | 'open_empty_wallet_receipt_falls'
  | 'cornered_glance_right_left'
  | 'lean_left_90deg_kick_aura_sunglasses_drop'
  | 'casual_left_step_aura_farming'
  | 'bounce_off_right_barrier_confused'
  | 'lower_sunglasses_point_camera'
  | 'morning_stretch_then_bed_collapse_crush'
  | 'cut_chain_scissors_bend_then_wide_eyed_freeze'
  | 'slam_gate_jawdrop_carrying_sack'
  | 'read_phone_delighted_grin'
  | 'tap_pay_chains_shatter_deep_relief'
  | 'free_leap_arms_wide_open'
  | 'turn_slowly_toward_alley_dread'
  | 'stare_deadpan_at_camera_final_hold';

export type CharacterOutfit =
  | 'sleepwear'
  | 'casual_hoodie'
  | 'casual_tee'
  | 'smart_shirt'
  | 'business_suit'
  | 'work_rush'
  | 'survival_tee'
  | 'survival_jacket'
  | 'outdoor_vest'
  | 'elder_cardigan'
  | 'raka_gamer'
  | 'raka_sultan'
  | 'raka_overwhelmed'
  | 'raka_philosopher'
  | 'woman_casual'
  | 'woman_exec'
  | 'woman_village';

export type CharacterView = 'front' | 'side' | 'back';

export type CharacterFacing = 'front' | 'left' | 'right' | 1 | -1;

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
  hairStyle: 'messy_asian' | 'short_crop' | 'curtain_bangs' | 'slick_back' | 'woman_bob' | 'woman_long' | 'woman_braid';
  eyeColor: string;
  gender?: 'male' | 'female';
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
  defaultOutfit?: CharacterOutfit;
  tieColor?: string;
  defaultStage?: CharacterStage;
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
  shirt?: string;
  ageStage?: CharacterAgeStage;
  stage?: CharacterStage;
  glasses?: boolean;
  xrayEyes?: boolean;
  view?: CharacterView;
  facing?: 1 | -1;
  lookX?: number;
  lookY?: number;
  whiteStreak?: boolean;
  headTilt?: number;
  eyeBlink?: boolean;
}

export interface ActorState {
  characterId?: string;
  ageStage?: CharacterAgeStage;
  stage?: CharacterStage;
  artStyle?: CharacterArtStyle;
  propVariant?: 'logistics' | 'books' | 'thumbs_up';
  glasses?: boolean;
  xrayEyes?: boolean;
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
  shirt?: string;
  phoneScreen?: PhoneScreenMode;
  lookX?: number;
  lookY?: number;
  beard?: boolean;
  beardLevel?: 0 | 1 | 2 | 3;
  headTilt?: number;
  eyeBlink?: boolean;
  mouthOpenScale?: number;
  entrance?: EntranceType;
  midChange?: ActorMidChange;
}

export interface CharacterSpec {
  presetId: string;
  stage?: CharacterStage;
  artStyle?: CharacterArtStyle;
  mood: CharacterMood;
  pose: CharacterPose;
  x: number;
  y: number;
  moveToX?: number;
  moveToY?: number;
  scale?: number;
  facing?: CharacterFacing;
  view?: CharacterView;
  outfit?: CharacterOutfit;
  shirt?: string;
  beard?: boolean;
  xrayEyes?: boolean;
  glasses?: boolean;
  lookX?: number;
  lookY?: number;
  headTilt?: number;
  eyeBlink?: boolean;
}

export interface CameraSpec {
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  shake?: boolean;
  shakeIntensity?: number;
  type?: string;
  zoom_from?: number;
  zoom_to?: number;
  pan_x?: [number, number];
  pan_y?: [number, number];
  handheld_shake?: number;
}

export type SceneMode = 'WITH_CHARACTER' | 'NO_CHARACTER' | 'BACKGROUND_EXTRAS';

export interface SnowFloatingCardSpec {
  enabled: boolean;
  appear_at_sec?: number;
  label?: string;
  tone?: 'normal' | 'warning' | 'danger' | 'gold';
}

export interface SnowHudSpec {
  top_left: string;
  top_right: string;
  status_level: 'normal' | 'warning' | 'danger' | 'gold';
  temp_c?: number;
  aura_value?: string;
  left_turn_pct?: number;
  floating_card?: SnowFloatingCardSpec;
}

export interface SnowElevenLabsSpec {
  text: string;
  emotion_cue: string;
  stability: number;
  similarity_boost: number;
  style: number;
  speed: number;
}

export interface SnowSubtitleCue {
  start_sec: number;
  end_sec: number;
  text: string;
  highlight: string[];
  words?: WordStamp[];
}

export interface SnowSfxCue {
  at_sec: number;
  cue: string;
  volume: number;
}

export interface SnowEnvironmentLayersSpec {
  background: string;
  midground: string;
  foreground: string;
  lighting: string;
}

export interface SnowCharacterSpec {
  preset_id: string;
  art_style?: CharacterArtStyle;
  emotion?: string;
  gesture?: CharacterPose | string;
  aura_foot?: boolean;
  sunglasses?: boolean;
  position?: {
    x: number;
    y: number;
    scale?: number;
    facing?: CharacterFacing;
  };
}

export interface SnowChapterSpec {
  chapter_id: number;
  title: string;
  start_sec: number;
  end_sec: number;
  bgm_mood: string;
}

export interface XRayEffectSpec {
  mode: string;
  activeFromFrame: number;
  pulseColor?: string;
  accentColor?: string;
  shatterTriggerFrame?: number;
  targetLabel?: string;
  leftCarTag?: string;
  rightCarTag?: string;
  bpmValue?: number;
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

export interface ElevenLabsVoiceSettings {
  stability?: number;
  similarity_boost?: number;
  style?: number;
  speed?: number;
  use_speaker_boost?: boolean;
}

export type VoiceDelivery =
  | 'nervous_hook'
  | 'excited_gamer'
  | 'intimate_warm'
  | 'confident_smirk'
  | 'exhausted_sigh'
  | 'panic_rush'
  | 'calm_reflective';

export interface GestureCue {
  atWord: string;
  mood?: 'shock' | 'happy' | 'smirk' | 'worried' | 'neutral';
  pose?: 'idle' | 'phone' | 'wave' | 'panic' | 'lean_forward' | 'point_camera' | 'sigh_slouch' | 'hold_cup';
  headTilt?: number;
  eyeBlink?: boolean;
}

export interface DialogueItem {
  text: string;
  voice?: string;
  rate?: string;
  pitch?: string;
  ttsProvider?: 'elevenlabs' | 'edge';
  delivery?: VoiceDelivery;
  voiceSettings?: ElevenLabsVoiceSettings;
  gestureCues?: GestureCue[];
  tts_engine?: 'edge' | 'elevenlabs';
  elevenlabs_voice_id?: string;
  elevenlabs_settings?: ElevenLabsVoiceSettings;
  pauseBeforeSec?: number;
  audioFile: string;
  audioVolume?: number;
  sfx?: string | null;
  sfxVolume?: number;
  sfxEvents?: SfxEvent[];
  startFrame: number;
  durationInFrames: number;
  durationSec: number;
  words: WordStamp[];
  shot?: ShotSpec;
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
  mode?: 'survival' | 'population_zero' | 'fade_to_zero' | 'timestop' | 'inflation' | 'last_man';
  statusText?: 'NORMAL' | 'FROZEN';
  quotaText?: string;
  calmMode?: boolean;
  womenCount?: number;
  confidence?: number;
  stamina?: number;
  statusLabel?: string;
}

export interface XRayCuanHudState {
  cuan: string;
  suspicion: number;
  suspicionEnd?: number;
  status?: string;
}

export interface WapresHudState {
  status: string;
  privacy: number;
  privacyEnd?: number;
  level?: 'normal' | 'warning' | 'danger' | 'gold';
}

export type CozyEcosystemHudSpec = SnowHudSpec;
export type JumpPhysicsHudSpec = SnowHudSpec;
export type AuraLeftTurnHudSpec = SnowHudSpec;
export type DebtPhysicalHudSpec = SnowHudSpec;
export type PowerbankLoopHudSpec = SnowHudSpec;

export interface PowerbankTelemetrySpec {
  pb_a_from: number;
  pb_a_to: number;
  pb_b_from: number;
  pb_b_to: number;
  temp_c_from: number;
  temp_c_to: number;
  flicker_sequence?: number[];
}

export interface CrowdCharacterSpec {
  enabled: boolean;
  count: number;
  type: string;
}

export interface VoiceoverTrackSpec {
  track_id: string;
  file: string;
  start_sec: number;
  end_sec: number;
}

export interface VoiceoverConfigSpec {
  provider?: string;
  model_id?: string;
  voice_id?: string;
  voice_name?: string;
  mode?: string;
  tracks?: VoiceoverTrackSpec[];
}

export type HudMode =
  | 'default'
  | 'survival'
  | 'timestop'
  | 'inflation'
  | 'xray_cuan'
  | 'wapres_status'
  | 'snow_survival'
  | 'cozy_ecosystem'
  | 'jump_physics'
  | 'aura_leftturn'
  | 'debt_physical'
  | 'powerbank_loop'
  | 'last_man';

export type AnyHudState = HudState | XRayCuanHudState | WapresHudState | SnowHudSpec;

export const isXRayCuanHud = (
  hud: AnyHudState
): hud is XRayCuanHudState => 'cuan' in hud;

export const isWapresHud = (
  hud: AnyHudState
): hud is WapresHudState => 'privacy' in hud && 'status' in hud;

export const isSnowHud = (
  hud: AnyHudState
): hud is SnowHudSpec => 'top_left' in hud && 'top_right' in hud;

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
  | 'money_bills'
  | 'snow_light'
  | 'snow_heavy'
  | 'cold_breath'
  | 'plaster_dust'
  | 'indoor_smoke_haze'
  | 'meltwater_splash'
  | 'cozy_dust_and_fur'
  | 'golden_motes_sepia'
  | 'scurrying_shadows'
  | 'electric_sparks_smoke'
  | 'twilight_rain'
  | 'birds_and_petals'
  | 'toxic_mist_haze'
  | 'sound_rings_toa'
  | 'vertical_jump_lines'
  | 'dream_sparkles'
  | 'comedy_pain_sparks'
  | 'falling_flipflops'
  | 'purple_gold_aura_flames'
  | 'anime_speed_lines'
  | 'camera_flashes_aura'
  | 'wood_splinters_dust'
  | 'metal_sparks'
  | 'comic_sweat_fountain'
  | 'confetti_poof'
  | 'golden_chain_shatter'
  | 'tremor_pebbles'
  | 'electric_flow_sparks'
  | 'heat_steam_red'
  | 'fading_warm_vapor';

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
  scene_id?: string;
  chapter?: number;
  vo_track?: string;
  beats?: string[];
  start_sec?: number;
  duration_sec?: number;
  mode?: SceneMode;
  background: string;
  environment_layers?: SnowEnvironmentLayersSpec;
  props?: string[];
  crowd_characters?: CrowdCharacterSpec;
  visualNotes?: string;
  timeBadge?: string;
  timeBadgeBeat2?: string;
  timeCounter?: TimeCounterSpec;
  timelapseCounter?: TimelapseCounterSpec;
  hideHud?: boolean;
  bgm?: string | null;
  bgmBeat2?: string;
  bgmFadeOut?: boolean;
  transition?: SceneTransitionType;
  transitionDirection?: TransitionDirection;
  transitionFrames?: number;
  whipPanBlur?: boolean;
  exitSfx?: string;
  tailPadFrames?: number;
  particles?: ParticlePreset;
  frostIntensity?: number;
  lighting?: LightingSpec;
  hud: AnyHudState;
  snowHud?: SnowHudSpec;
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
  camera?: CameraSpec;
  telemetry?: PowerbankTelemetrySpec;
  xrayEffect?: XRayEffectSpec;
  characters?: CharacterSpec[];
  figurans?: CharacterSpec[];
  character?: CharacterSpec | ActorState | SnowCharacterSpec | null;
  elevenlabs?: SnowElevenLabsSpec;
  subtitles?: SnowSubtitleCue[];
  sfx?: SnowSfxCue[];
  durationInFrames: number;
  dialogues: DialogueItem[];
}

export interface TimelineData {
  storyId?: string;
  story_id?: string;
  title?: string;
  seriesTitle: string;
  partLabel: string;
  brand_handle?: string;
  format?: string;
  chapter?: number;
  chapters?: SnowChapterSpec[];
  targetWomenMilestone?: number;
  shadowbanSafe?: boolean;
  characterBible?: {
    presetId?: string;
    stage?: CharacterStage;
    artStyle?: CharacterArtStyle;
    anchors?: string;
  };
  ctaText?: string;
  ctaFooter?: string;
  brandHandle?: string;
  watermark?: string;
  visualStyle?: string;
  visual_style?: 'A4_cozy_storytelling' | 'A8_ghibli' | string;
  engine_preset?: string;
  resolution?: { width: number; height: number };
  total_duration_sec?: number;
  transition_gap_sec?: number;
  hudMode?: HudMode;
  hud_mode?: HudMode | string;
  defaultVoice?: string;
  pacing?: string;
  fps: number;
  transitionFrames: number;
  defaultCharacter?: string;
  voiceover_config?: VoiceoverConfigSpec;
  totalDurationInFrames: number;
  totalDurationSec: number;
  scenes: SceneItem[];
}

export interface UtangStoryScene {
  scene_id: string;
  chapter: number;
  vo_track: string;
  beats: string[];
  start_sec: number;
  duration_sec: number;
  mode: SceneMode;
  hud: SnowHudSpec;
  camera: CameraSpec;
  environment_layers: SnowEnvironmentLayersSpec;
  props: string[];
  character: SnowCharacterSpec | null;
  crowd_characters?: CrowdCharacterSpec;
  elevenlabs: SnowElevenLabsSpec;
  subtitles: SnowSubtitleCue[];
  sfx: SnowSfxCue[];
}

export interface UtangStoryData {
  story_id: string;
  title: string;
  brand_handle: string;
  format: string;
  visual_style: string;
  hud_mode: HudMode;
  resolution: { width: number; height: number };
  fps: number;
  total_duration_sec: number;
  voiceover_config: VoiceoverConfigSpec;
  chapters: SnowChapterSpec[];
  scenes: UtangStoryScene[];
}
