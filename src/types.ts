export interface WordTiming {
  word: string;
  start: number; // seconds
  end: number;   // seconds
  probability?: number;
  segment?: number;
}

export interface WordsPayload {
  audio: string;
  language: string;
  duration: number;
  words: WordTiming[];
}

export interface SceneWindow {
  from: number;
  durationInFrames: number;
}
