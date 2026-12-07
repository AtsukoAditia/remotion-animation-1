import { ParticlePreset, SceneItem, SnowSubtitleCue, WordStamp } from '../../../types';

export interface CozyAtmosphereConfig {
  primaryParticle: ParticlePreset;
  secondaryParticle?: ParticlePreset;
}

interface SanitizedWord extends WordStamp {
  cleanText: string;
  pauseAfter: boolean;
}

const HIGHLIGHT_STOPWORDS = new Set([
  'DI',
  'KE',
  'DARI',
  'DAN',
  'YANG',
  'INI',
  'ITU',
  'ADA',
  'JADI',
  'TAK',
  'TIAP',
  'SATU',
  'TIDAK',
  'ATAU',
  'TETAP',
  'LU',
]);

// Words that read unnaturally if stranded as the very last token before a screen cut
const NO_DANGLING_TAIL = new Set([
  'DI',
  'KE',
  'DARI',
  'YANG',
  'DAN',
  'ATAU',
  'BIAR',
  'UNTUK',
  'DALAM',
  'TANPA',
  'ENAM',
  'SEPULUH',
  'RIBU',
  'RATUS',
  'JUTA',
  'MILIAR',
  'PALING',
  'CUMA',
  'SERTA',
  'SAAT',
  'LEBIH',
  'JAUH',
  'JADI',
]);

/**
 * Resolves the deterministic atmospheric particle preset(s) for each of the
 * 11 scenes in "Semua Kucing Hilang dari Dunia" (A4: Cozy Storytelling).
 */
export function getKucingSceneAtmosphere(sceneId: string): CozyAtmosphereConfig {
  switch (sceneId) {
    case 's01_hook_600juta_kucing':
    case 's02_minimarket_warteg_sepi':
    case 's03_petshop_kolaps_digital':
    case 's10_konklusi_penjaga_peradaban':
      return { primaryParticle: 'cozy_dust_and_fur' };
    case 's04_sejarah_10ribu_tahun':
      return { primaryParticle: 'golden_motes_sepia' };
    case 's05_ledakan_tikus_pasar':
      return { primaryParticle: 'scurrying_shadows' };
    case 's06_gudang_beras_korsleting':
      return { primaryParticle: 'electric_sparks_smoke' };
    case 's07_wabah_kota_hujan':
      return { primaryParticle: 'twilight_rain' };
    case 's08_plot_twist_burung_selamat':
      return { primaryParticle: 'birds_and_petals' };
    case 's09_paradoks_racun_kimia':
      return { primaryParticle: 'toxic_mist_haze' };
    case 's11_outro_debat_cta':
    default:
      return {
        primaryParticle: 'cozy_dust_and_fur',
        secondaryParticle: 'birds_and_petals',
      };
  }
}

function normalizeToken(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9°%-]/g, '');
}

function collectChunkHighlights(
  chunkCleanTokens: string[],
  sourceCues: SnowSubtitleCue[] | undefined
): string[] {
  if (!sourceCues || sourceCues.length === 0) return [];
  const phrases = sourceCues.flatMap((c) => c.highlight ?? []);
  const matched = new Set<string>();

  for (const phrase of phrases) {
    const phraseTokens = phrase
      .split(/\s+/)
      .map(normalizeToken)
      .filter(Boolean);
    const contentTargets = phraseTokens.filter(
      (tok) => !HIGHLIGHT_STOPWORDS.has(tok) && tok.length >= 3
    );
    const hasContentMatch = contentTargets.some((tok) =>
      chunkCleanTokens.includes(tok)
    );
    if (!hasContentMatch) continue;

    for (const tok of phraseTokens) {
      if (chunkCleanTokens.includes(tok)) {
        matched.add(tok);
      }
    }
  }

  return Array.from(matched);
}

/**
 * Strips standalone punctuation tokens (e.g. ElevenLabs em-dash "—") and
 * transfers their clause-pause signal onto the immediately preceding spoken word.
 */
function sanitizeWordStream(rawWords: WordStamp[]): SanitizedWord[] {
  const result: SanitizedWord[] = [];

  for (const w of rawWords) {
    const trimmed = w.text.trim();
    const isStandalonePunct = /^[\u2014\u2013\-.,;:!?]+$/.test(trimmed);
    if (isStandalonePunct) {
      if (result.length > 0) {
        result[result.length - 1].pauseAfter = true;
      }
      continue;
    }

    const cleanText = trimmed
      .replace(/^[\u2014\u2013\-.,;:]+/, '')
      .replace(/[,;:]+$/, '')
      .replace(/(?<!\.)\.$/, '')
      .trim();
    if (!cleanText) continue;

    result.push({
      text: cleanText,
      cleanText,
      startSec: w.startSec,
      endSec: w.endSec,
      pauseAfter: /[.,!?;:\u2014]$/.test(trimmed),
    });
  }

  return result;
}

/**
 * Splits a natural spoken clause into balanced 2-5 word screens while avoiding
 * stranding short glue prepositions/conjunctions at the end of a screen.
 */
function splitClauseBalanced(
  clause: SanitizedWord[],
  maxWordsPerCue = 5
): SanitizedWord[][] {
  if (clause.length <= maxWordsPerCue) return [clause];

  const targetSize =
    maxWordsPerCue <= 4
      ? Math.min(3, maxWordsPerCue)
      : clause.length <= 8
      ? Math.ceil(clause.length / 2)
      : 4;
  const result: SanitizedWord[][] = [];
  let cursor = 0;

  while (cursor < clause.length) {
    const remaining = clause.length - cursor;
    if (remaining <= maxWordsPerCue) {
      result.push(clause.slice(cursor));
      break;
    }

    let take = Math.min(targetSize, remaining - 2);
    if (remaining === 5 && maxWordsPerCue === 4) take = 3;
    else if (remaining === 6) take = 3;
    else if (remaining === 7) take = 3;
    else if (remaining === 8) take = 4;

    const tailTok = normalizeToken(clause[cursor + take - 1].cleanText);
    if (NO_DANGLING_TAIL.has(tailTok)) {
      if (take > 2) {
        take -= 1;
      } else if (remaining - (take + 1) >= 2 && take + 1 <= maxWordsPerCue) {
        take += 1;
      }
    }

    result.push(clause.slice(cursor, cursor + take));
    cursor += take;
  }

  return result;
}

/**
 * Aligns 2-5 word karaoke subtitle cues directly to ElevenLabs / Edge word timestamps
 * respecting natural sentence/clause pauses and per-word live sync metadata.
 */
export function alignCozySubtitlesToWords(
  subtitles: SnowSubtitleCue[] | undefined,
  scene: SceneItem,
  fps = 30,
  maxWordsPerCue = 5
): SnowSubtitleCue[] | undefined {
  const dlg = scene.dialogues[0];
  if (!dlg || !dlg.words || dlg.words.length === 0) return subtitles;

  const dlgStartSec = dlg.startFrame / fps;
  const words = sanitizeWordStream(dlg.words);
  if (words.length === 0) return subtitles;

  // Step 1: Split strictly along spoken clauses (punctuation or >= 0.18s pause)
  const clauses: SanitizedWord[][] = [];
  let curClause: SanitizedWord[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const nextW = words[i + 1];
    curClause.push(w);
    const hasGap = Boolean(nextW) && nextW.startSec - w.endSec >= 0.18;
    if (w.pauseAfter || hasGap || i === words.length - 1) {
      clauses.push(curClause);
      curClause = [];
    }
  }

  // Merge single-word exclamations/leads only if short & tightly contiguous without hard stop
  const mergedClauses: SanitizedWord[][] = [];
  for (const cl of clauses) {
    if (
      cl.length === 1 &&
      mergedClauses.length > 0 &&
      mergedClauses[mergedClauses.length - 1].length <= 3
    ) {
      mergedClauses[mergedClauses.length - 1].push(...cl);
    } else {
      mergedClauses.push([...cl]);
    }
  }

  // Step 2: Balance any long clause into crisp readable screens
  const chunks: SanitizedWord[][] = mergedClauses.flatMap((cl) =>
    splitClauseBalanced(cl, maxWordsPerCue)
  );
  const maxSceneSec = scene.durationInFrames / fps;

  return chunks.map((chunk, idx) => {
    const nextChunk = chunks[idx + 1];
    const startSec = dlgStartSec + chunk[0].startSec;
    const rawEnd = dlgStartSec + chunk[chunk.length - 1].endSec;
    const endSec = nextChunk
      ? Math.max(rawEnd, dlgStartSec + nextChunk[0].startSec - 0.004)
      : Math.min(maxSceneSec, rawEnd + 0.14);

    const chunkCleanTokens = chunk
      .map((w) => normalizeToken(w.cleanText))
      .filter(Boolean);

    return {
      start_sec: Number(startSec.toFixed(3)),
      end_sec: Number(endSec.toFixed(3)),
      text: chunk.map((w) => w.cleanText).join(' '),
      highlight: collectChunkHighlights(chunkCleanTokens, subtitles),
      words: chunk.map((w) => ({
        text: w.cleanText,
        startSec: Number((dlgStartSec + w.startSec).toFixed(3)),
        endSec: Number((dlgStartSec + w.endSec).toFixed(3)),
      })),
    };
  });
}
