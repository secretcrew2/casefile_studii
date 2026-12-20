import { WordTiming } from "../types";

export const FPS = 30;

export const secToFrames = (sec: number): number => Math.round(sec * FPS);

/**
 * Finds the start time (in seconds) of the first word matching `target`,
 * optionally searching after `afterSec`.
 */
export function findWordStart(
  words: WordTiming[],
  target: string,
  fallbackSec: number,
  afterSec = 0
): number {
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const needle = clean(target);
  const hit = words.find(
    (w) => w.start >= afterSec && clean(w.word).includes(needle)
  );
  return hit ? hit.start : fallbackSec;
}

/** Groups flat word timings into 3–5 word lower-third caption chunks. */
export function chunkWords(words: WordTiming[], chunkSize = 4): WordTiming[][] {
  const chunks: WordTiming[][] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize));
  }
  return chunks;
}
