export interface TextStats {
  words: number;
  /** Characters including spaces, counted per Unicode code point (so an emoji is 1, not 2). */
  chars: number;
  charsNoSpaces: number;
  sentences: number;
  /** Non-empty lines: pressing Enter starts a new paragraph, as in Word and Google Docs. */
  paragraphs: number;
  readingSeconds: number;
  speakingSeconds: number;
  /** Length by X's counting rule: Chinese, Japanese and Korean characters count double. */
  xLength: number;
}

export const READING_WORDS_PER_MINUTE = 200;
export const SPEAKING_WORDS_PER_MINUTE = 130;

/** A token is only a word if it has a letter or digit; a lone "—" or "•" is not. */
const HAS_ALNUM = /[\p{L}\p{N}]/u;

/**
 * Scripts written without spaces between words. Splitting on whitespace would
 * count a whole Chinese or Japanese paragraph as ONE word, so these are
 * segmented with the browser's dictionary-based word breaker instead.
 * (Korean, Vietnamese and the other scripts here use spaces and need no help.)
 */
const UNSPACED_TEST = /[\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u{20000}-\u{2FA1F}]/u;
const UNSPACED_UNITS = /[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u{20000}-\u{2FA1F}]|[^\s\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u{20000}-\u{2FA1F}]+/gu;

type SegmenterCtor = new (
  locales?: string | string[],
  options?: { granularity: "word" | "sentence" | "grapheme" },
) => { segment(input: string): Iterable<{ segment: string; isWordLike?: boolean }> };

function getSegmenter(granularity: "word" | "sentence") {
  const Ctor = (Intl as unknown as { Segmenter?: SegmenterCtor }).Segmenter;
  return Ctor ? new Ctor(undefined, { granularity }) : null;
}

let wordSegmenter: ReturnType<typeof getSegmenter> | undefined;
let sentenceSegmenter: ReturnType<typeof getSegmenter> | undefined;

function countWords(text: string): number {
  let count = 0;
  for (const token of text.split(/\s+/)) {
    if (!token || !HAS_ALNUM.test(token)) continue;
    if (!UNSPACED_TEST.test(token)) {
      count += 1;
      continue;
    }
    wordSegmenter ??= getSegmenter("word");
    if (wordSegmenter) {
      for (const part of wordSegmenter.segment(token)) if (part.isWordLike) count += 1;
    } else {
      // Older browsers: treat each Han/kana character as a word, and runs of anything else as one.
      count += (token.match(UNSPACED_UNITS) ?? []).filter((unit) => HAS_ALNUM.test(unit)).length;
    }
  }
  return count;
}

function countSentences(text: string): number {
  sentenceSegmenter ??= getSegmenter("sentence");
  let count = 0;
  if (sentenceSegmenter) {
    for (const part of sentenceSegmenter.segment(text)) if (HAS_ALNUM.test(part.segment)) count += 1;
    return count;
  }
  // Fallback: split after . ! ? and their Chinese/Japanese, Arabic and Indic equivalents.
  for (const part of text.split(/[.!?…。！？؟।॥]+/u)) if (HAS_ALNUM.test(part)) count += 1;
  return count;
}

/** Number of Unicode code points (an emoji such as 😀 is one, though `.length` says two). */
export function countCodePoints(text: string): number {
  return text.length - (text.match(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g)?.length ?? 0);
}

/** X weights most characters 1 and CJK-style characters 2 (twitter-text "weighted" ranges). */
function xWeightedLength(text: string): number {
  let total = 0;
  for (const char of text) {
    const cp = char.codePointAt(0) ?? 0;
    const light =
      (cp >= 0x0000 && cp <= 0x10ff) ||
      (cp >= 0x2000 && cp <= 0x200d) ||
      (cp >= 0x2010 && cp <= 0x201f) ||
      (cp >= 0x2032 && cp <= 0x2037);
    total += light ? 1 : 2;
  }
  return total;
}

export function analyzeText(text: string): TextStats {
  if (!HAS_ALNUM.test(text)) {
    // Nothing countable as a word, but characters still count (e.g. "!!!" or an emoji).
    return {
      words: 0,
      chars: countCodePoints(text),
      charsNoSpaces: countCodePoints(text.replace(/\s/g, "")),
      sentences: 0,
      paragraphs: 0,
      readingSeconds: 0,
      speakingSeconds: 0,
      xLength: xWeightedLength(text),
    };
  }

  const words = countWords(text);
  return {
    words,
    chars: countCodePoints(text),
    charsNoSpaces: countCodePoints(text.replace(/\s/g, "")),
    sentences: countSentences(text),
    paragraphs: text.split(/\r?\n/).filter((line) => HAS_ALNUM.test(line)).length,
    readingSeconds: Math.round((words / READING_WORDS_PER_MINUTE) * 60),
    speakingSeconds: Math.round((words / SPEAKING_WORDS_PER_MINUTE) * 60),
    xLength: xWeightedLength(text),
  };
}
