import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { WordTiming } from "../types";
import { chunkWords } from "../utils/timing";

interface Props {
  words: WordTiming[];
}

export const KaraokeCaptions: React.FC<Props> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  const chunks = useMemo(() => chunkWords(words, 4), [words]);

  const activeChunk = chunks.find((chunk, idx) => {
    const start = chunk[0]?.start ?? 0;
    const nextStart =
      chunks[idx + 1]?.[0]?.start ?? (chunk[chunk.length - 1]?.end ?? 0) + 0.8;
    return currentTime >= start && currentTime < nextStart;
  });

  if (!activeChunk) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        top: 1380,
        minHeight: 160,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "12px 18px",
        textAlign: "center",
        fontFamily: "'Inter', sans-serif",
        fontSize: 54,
        fontWeight: 800,
        lineHeight: 1.25,
        textShadow: "0 4px 18px rgba(0,0,0,0.85)",
      }}
    >
      {activeChunk.map((w, i) => {
        const isActive = currentTime >= w.start && currentTime <= w.end + 0.08;
        const isPast = currentTime > w.end + 0.08;
        return (
          <span
            key={`${w.start}-${i}`}
            style={{
              color: isActive
                ? "#D4A359"
                : isPast
                ? "#E5E5E5"
                : "rgba(229,229,229,0.55)",
              transform: isActive ? "scale(1.06)" : "scale(1)",
              display: "inline-block",
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
