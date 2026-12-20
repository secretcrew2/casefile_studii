import React from "react";
import { Composition } from "remotion";
import wordsData from "../public/words.json";
import { SomertonMan } from "./SomertonMan";
import { WordsPayload } from "./types";
import { FPS, secToFrames } from "./utils/timing";

const payload = wordsData as WordsPayload;
const totalDurationSec = (payload.duration || 45) + 1.2;

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SomertonMan"
      component={SomertonMan}
      durationInFrames={secToFrames(totalDurationSec)}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
