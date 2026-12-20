import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Word } from "../types";

interface KaraokeCaptionsProps {
  words: Word[];
  wordsPerChunk?: number;
}

export const KaraokeCaptions: React.FC<KaraokeCaptionsProps> = ({
  words,
  wordsPerChunk = 3,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Group words into compact 3-word chunks so uppercase text doesn't wrap excessively
  const chunks = useMemo(() => {
    const groups: Word[][] = [];
    for (let i = 0; i < words.length; i += wordsPerChunk) {
      groups.push(words.slice(i, i + wordsPerChunk));
    }
    return groups;
  }, [words, wordsPerChunk]);

  const activeChunk = chunks.find(
    (chunk) =>
      chunk.length > 0 &&
      currentTime >= chunk[0].start - 0.08 &&
      currentTime <= chunk[chunk.length - 1].end + 0.25
  );

  if (!activeChunk) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        bottom: 430,
        left: 64,
        right: 64,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "8px 16px",
          padding: "16px 28px",
          borderRadius: 14,
          backgroundColor: "rgba(15, 15, 17, 0.78)",
          backdropFilter: "blur(6px)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.65)",
          textAlign: "center",
        }}
      >
        {activeChunk.map((w, idx) => {
          const isActive =
            currentTime >= w.start - 0.04 && currentTime <= w.end + 0.08;
          const isPast = currentTime > w.end + 0.08;

          return (
            <span
              key={`${w.word}-${w.start}-${idx}`}
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: 54,
                fontWeight: 900,
                lineHeight: 1.15,
                letterSpacing: "0.03em",
                textTransform: "uppercase",
                color: isActive
                  ? "#D4A359"
                  : isPast
                  ? "#FFFFFF"
                  : "rgba(229, 229, 229, 0.55)",
                textShadow: isActive
                  ? "0 0 18px rgba(212, 163, 89, 0.35), 0 4px 12px rgba(0, 0, 0, 0.9)"
                  : "0 4px 12px rgba(0, 0, 0, 0.9)",
                transform: isActive ? "scale(1.06)" : "scale(1)",
                display: "inline-block",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
