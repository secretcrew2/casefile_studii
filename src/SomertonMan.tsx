import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import wordsData from "../public/words.json";
import { KaraokeCaptions } from "./components/KaraokeCaptions";
import { WordsPayload } from "./types";
import { findWordStart, secToFrames } from "./utils/timing";

const payload = wordsData as WordsPayload;

const BG_STYLE: React.CSSProperties = {
  backgroundColor: "#0F0F11",
  color: "#E5E5E5",
  fontFamily: "'Inter', sans-serif",
};

/* ---------- SCENE 1: The Body on the Seawall ---------- */
const Scene1Beach: React.FC<{
  injuriesFrame: number;
  poisonFrame: number;
  labelsFrame: number;
}> = ({ injuriesFrame, poisonFrame, labelsFrame }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [1.04, 1.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tag1 = spring({
    frame: frame - injuriesFrame,
    fps,
    config: { damping: 18 },
  });
  const tag2 = spring({
    frame: frame - poisonFrame,
    fps,
    config: { damping: 18 },
  });
  const strikeW = interpolate(frame, [labelsFrame, labelsFrame + 25], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={BG_STYLE}>
      <Img
        src={staticFile("somerton_beach_1948.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "grayscale(100%) contrast(1.1) brightness(0.62)",
          transform: `scale(${scale})`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at center, rgba(15,15,17,0.15) 35%, rgba(15,15,17,0.88) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 64,
          fontSize: 28,
          letterSpacing: 4,
          color: "#D4A359",
        }}
      >
        CASE #1948-SA // ADELAIDE
      </div>
      <div
        style={{
          position: "absolute",
          top: 210,
          left: 64,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div
          style={{
            opacity: tag1,
            fontSize: 34,
            fontWeight: 700,
            background: "rgba(15,15,17,0.8)",
            padding: "10px 20px",
            borderLeft: "4px solid #D4A359",
          }}
        >
          INJURIES: NONE
        </div>
        <div
          style={{
            opacity: tag2,
            fontSize: 34,
            fontWeight: 700,
            background: "rgba(15,15,17,0.8)",
            padding: "10px 20px",
            borderLeft: "4px solid #D4A359",
          }}
        >
          TOXICOLOGY: NEGATIVE
        </div>
        <div
          style={{
            position: "relative",
            fontSize: 34,
            fontWeight: 700,
            background: "rgba(15,15,17,0.8)",
            padding: "10px 20px",
            borderLeft: "4px solid #9E2A2B",
          }}
        >
          LABELS: REMOVED
          <svg
            width="100%"
            height="6"
            style={{ position: "absolute", left: 0, top: "50%" }}
          >
            <line
              x1="0"
              y1="3"
              x2={`${strikeW}%`}
              y2="3"
              stroke="#9E2A2B"
              strokeWidth="5"
            />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 2: The Hidden Scrap ---------- */
const Scene2Scrap: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sweep = interpolate(frame, [85, 115], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardOpacity = interpolate(frame, [130, 155], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ ...BG_STYLE, justifyContent: "center", alignItems: "center" }}
    >
      <div
        style={{ transform: `rotate(-2.5deg) scale(${zoom})`, position: "relative" }}
      >
        <Img
          src={staticFile("tamam_shud_scrap.jpg")}
          style={{
            width: 820,
            maxHeight: 680,
            objectFit: "contain",
            boxShadow: "0 24px 70px rgba(0,0,0,0.85)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 36,
            height: 44,
            width: `${sweep}%`,
            backgroundColor: "rgba(212,163,89,0.28)",
          }}
        />
      </div>
      <div style={{ position: "absolute", top: 1120, textAlign: "center" }}>
        <div style={{ fontSize: 28, letterSpacing: 4, color: "#8A8F98" }}>
          PERSIAN: TAMÁM SHUD
        </div>
        <div
          style={{
            opacity: cardOpacity,
            marginTop: 18,
            fontSize: 54,
            fontWeight: 900,
            color: "#FFFFFF",
          }}
        >
          “IT IS FINISHED.”
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 3: The Suitcase Evidence & The Code ---------- */
const Scene3EvidenceAndCode: React.FC<{ codeSwitchFrame: number }> = ({
  codeSwitchFrame,
}) => {
  const frame = useCurrentFrame();
  const showCode = frame >= codeSwitchFrame;
  const badgeOpacity = interpolate(
    frame,
    [codeSwitchFrame + 45, codeSwitchFrame + 70],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill
      style={{ ...BG_STYLE, justifyContent: "center", alignItems: "center" }}
    >
      {!showCode ? (
        <div style={{ textAlign: "center" }}>
          <Img
            src={staticFile("suitcase_evidence.jpg")}
            style={{
              width: 680,
              maxHeight: 820,
              objectFit: "contain",
              boxShadow: "0 20px 60px rgba(0,0,0,0.8)",
            }}
          />
          <div
            style={{
              marginTop: 28,
              fontSize: 28,
              letterSpacing: 3,
              color: "#8A8F98",
            }}
          >
            POLICE EVIDENCE // ADELAIDE
          </div>
        </div>
      ) : (
        <div style={{ position: "relative", textAlign: "center" }}>
          <svg
            width="24"
            height="420"
            style={{ position: "absolute", left: -44, top: 40 }}
          >
            <path
              d="M20 0 H4 V420 H20"
              fill="none"
              stroke="#D4A359"
              strokeWidth="5"
            />
          </svg>
          <Img
            src={staticFile("somerton_code.jpg")}
            style={{
              width: 820,
              maxHeight: 640,
              objectFit: "contain",
              filter: "contrast(1.22)",
            }}
          />
          <div
            style={{
              opacity: badgeOpacity,
              marginTop: 28,
              display: "inline-block",
              padding: "10px 24px",
              border: "2px solid #9E2A2B",
              color: "#E5E5E5",
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: 3,
            }}
          >
            STATUS: UNDECIPHERED
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------- SCENE 4: Spy Theory vs. DNA Reality ---------- */
const Scene4Cast: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [1.12, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dnaIn = interpolate(frame, [105, 130], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ ...BG_STYLE, justifyContent: "center", alignItems: "center" }}
    >
      <Img
        src={staticFile("plaster_cast_carl_webb.jpg")}
        style={{
          width: 780,
          maxHeight: 960,
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: "grayscale(65%) contrast(1.08)",
          boxShadow: "0 24px 64px rgba(0,0,0,0.85)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 108,
          right: 64,
          textAlign: "right",
        }}
      >
        <div
          style={{
            fontSize: 28,
            color: "#8A8F98",
            textDecoration: dnaIn > 0.2 ? "line-through" : "none",
          }}
        >
          1948–2022: UNIDENTIFIED
        </div>
        <div
          style={{
            opacity: dnaIn,
            fontSize: 32,
            fontWeight: 800,
            color: "#D4A359",
            marginTop: 8,
          }}
        >
          2022 // DNA MATCH
        </div>
      </div>
      <div
        style={{
          opacity: dnaIn,
          position: "absolute",
          top: 1120,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 56, fontWeight: 900, letterSpacing: 2 }}>
          CARL WEBB
        </div>
        <div style={{ fontSize: 30, color: "#8A8F98", marginTop: 8 }}>
          Electrical Engineer • Melbourne
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 5: The Unanswered Question ---------- */
const Scene5Question: React.FC = () => {
  const frame = useCurrentFrame();
  const line2 = interpolate(frame, [35, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ ...BG_STYLE, justifyContent: "center", alignItems: "center" }}
    >
      <Img
        src={staticFile("somerton_code.jpg")}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.2,
          filter: "blur(6px) grayscale(100%)",
        }}
      />
      <div style={{ padding: "0 84px", textAlign: "center", zIndex: 2 }}>
        <div
          style={{
            fontSize: 52,
            color: "rgba(229,229,229,0.75)",
            fontWeight: 600,
          }}
        >
          So if he wasn’t a spy,
        </div>
        <div
          style={{
            opacity: line2,
            marginTop: 28,
            fontSize: 64,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.2,
          }}
        >
          what was that code{" "}
          <span style={{ borderBottom: "6px solid #D4A359", paddingBottom: 4 }}>
            really for?
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- MAIN COMPOSITION ---------- */
export const SomertonMan: React.FC = () => {
  const timing = useMemo(() => {
    const words = payload.words ?? [];
    const totalSec = Math.max(payload.duration || 45, 10);
    const end = totalSec + 1.2;

    const s2Raw = findWordStart(words, "inside", totalSec * 0.22, 1.0);
    const s2 = Math.min(Math.max(s2Raw, 2.0), end - 8.0);

    const s3Raw = findWordStart(words, "months", totalSec * 0.44, s2 + 1.5);
    const s3 = Math.min(Math.max(s3Raw, s2 + 2.0), end - 6.0);

    const s4Raw = findWordStart(words, "seventy", totalSec * 0.66, s3 + 1.5);
    const s4 = Math.min(Math.max(s4Raw, s3 + 2.0), end - 4.0);

    const s5Raw = findWordStart(words, "wasn't", totalSec * 0.85, s4 + 1.5);
    const s5 = Math.min(Math.max(s5Raw, s4 + 2.0), end - 2.0);

    const injuriesSec = findWordStart(words, "injuries", Math.min(3.6, s2 * 0.35), 0);
    const poisonSec = findWordStart(words, "poison", Math.min(4.6, s2 * 0.55), injuriesSec);
    const labelsSec = findWordStart(words, "label", Math.min(5.8, s2 * 0.75), poisonSec);
    const codeSwitchSec = findWordStart(words, "cover", s3 + (s4 - s3) * 0.5, s3 + 0.5);

    const safeFrames = (sec: number) => Math.max(1, secToFrames(sec));

    return {
      s1: { from: 0, durationInFrames: safeFrames(s2) },
      s2: { from: secToFrames(s2), durationInFrames: safeFrames(s3 - s2) },
      s3: { from: secToFrames(s3), durationInFrames: safeFrames(s4 - s3) },
      s4: { from: secToFrames(s4), durationInFrames: safeFrames(s5 - s4) },
      s5: { from: secToFrames(s5), durationInFrames: safeFrames(end - s5) },
      injuriesFrame: secToFrames(injuriesSec),
      poisonFrame: secToFrames(poisonSec),
      labelsFrame: secToFrames(labelsSec),
      codeSwitchFrame: Math.max(0, secToFrames(codeSwitchSec - s3)),
    };
  }, []);

  return (
    <AbsoluteFill style={BG_STYLE}>
      <Audio src={staticFile(payload.audio || "voiceover.mp3")} />

      <Sequence from={timing.s1.from} durationInFrames={timing.s1.durationInFrames}>
        <Scene1Beach
          injuriesFrame={timing.injuriesFrame}
          poisonFrame={timing.poisonFrame}
          labelsFrame={timing.labelsFrame}
        />
      </Sequence>
      <Sequence from={timing.s2.from} durationInFrames={timing.s2.durationInFrames}>
        <Scene2Scrap />
      </Sequence>
      <Sequence from={timing.s3.from} durationInFrames={timing.s3.durationInFrames}>
        <Scene3EvidenceAndCode codeSwitchFrame={timing.codeSwitchFrame} />
      </Sequence>
      <Sequence from={timing.s4.from} durationInFrames={timing.s4.durationInFrames}>
        <Scene4Cast />
      </Sequence>
      <Sequence from={timing.s5.from} durationInFrames={timing.s5.durationInFrames}>
        <Scene5Question />
      </Sequence>

      <KaraokeCaptions words={payload.words ?? []} />
    </AbsoluteFill>
  );
};
>
      <Img
        src={staticFile("somerton_code.jpg")}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.2,
          filter: "blur(6px) grayscale(100%)",
        }}
      />
      <div style={{ padding: "0 84px", textAlign: "center", zIndex: 2 }}>
        <div
          style={{
            fontSize: 52,
            color: "rgba(229,229,229,0.75)",
            fontWeight: 600,
          }}
        >
          So if he wasn’t a spy,
        </div>
        <div
          style={{
            opacity: line2,
            marginTop: 28,
            fontSize: 64,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.2,
          }}
        >
          what was that code{" "}
          <span style={{ borderBottom: "6px solid #D4A359", paddingBottom: 4 }}>
            really for?
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- MAIN COMPOSITION ---------- */
export const SomertonMan: React.FC = () => {
  const timing = useMemo(() => {
    const words = payload.words ?? [];
    const totalSec = Math.max(payload.duration || 45, 10);
    const end = totalSec + 1.2;

    const s2Raw = findWordStart(words, "inside", totalSec * 0.22, 1.0);
    const s2 = Math.min(Math.max(s2Raw, 2.0), end - 8.0);

    const s3Raw = findWordStart(words, "months", totalSec * 0.44, s2 + 1.5);
    const s3 = Math.min(Math.max(s3Raw, s2 + 2.0), end - 6.0);

    const s4Raw = findWordStart(words, "seventy", totalSec * 0.66, s3 + 1.5);
    const s4 = Math.min(Math.max(s4Raw, s3 + 2.0), end - 4.0);

    const s5Raw = findWordStart(words, "wasn't", totalSec * 0.85, s4 + 1.5);
    const s5 = Math.min(Math.max(s5Raw, s4 + 2.0), end - 2.0);

    const injuriesSec = findWordStart(words, "injuries", Math.min(3.6, s2 * 0.35), 0);
    const poisonSec = findWordStart(words, "poison", Math.min(4.6, s2 * 0.55), injuriesSec);
    const labelsSec = findWordStart(words, "label", Math.min(5.8, s2 * 0.75), poisonSec);
    const codeSwitchSec = findWordStart(words, "cover", s3 + (s4 - s3) * 0.5, s3 + 0.5);

    const safeFrames = (sec: number) => Math.max(1, secToFrames(sec));

    return {
      s1: { from: 0, durationInFrames: safeFrames(s2) },
      s2: { from: secToFrames(s2), durationInFrames: safeFrames(s3 - s2) },
      s3: { from: secToFrames(s3), durationInFrames: safeFrames(s4 - s3) },
      s4: { from: secToFrames(s4), durationInFrames: safeFrames(s5 - s4) },
      s5: { from: secToFrames(s5), durationInFrames: safeFrames(end - s5) },
      injuriesFrame: secToFrames(injuriesSec),
      poisonFrame: secToFrames(poisonSec),
      labelsFrame: secToFrames(labelsSec),
      codeSwitchFrame: Math.max(0, secToFrames(codeSwitchSec - s3)),
    };
  }, []);

  return (
    <AbsoluteFill style={BG_STYLE}>
      <Audio src={staticFile(payload.audio || "voiceover.mp3")} />

      <Sequence from={timing.s1.from} durationInFrames={timing.s1.durationInFrames}>
        <Scene1Beach
          injuriesFrame={timing.injuriesFrame}
          poisonFrame={timing.poisonFrame}
          labelsFrame={timing.labelsFrame}
        />
      </Sequence>
      <Sequence from={timing.s2.from} durationInFrames={timing.s2.durationInFrames}>
        <Scene2Scrap />
      </Sequence>
      <Sequence from={timing.s3.from} durationInFrames={timing.s3.durationInFrames}>
        <Scene3EvidenceAndCode codeSwitchFrame={timing.codeSwitchFrame} />
      </Sequence>
      <Sequence from={timing.s4.from} durationInFrames={timing.s4.durationInFrames}>
        <Scene4Cast />
      </Sequence>
      <Sequence from={timing.s5.from} durationInFrames={timing.s5.durationInFrames}>
        <Scene5Question />
      </Sequence>

      <KaraokeCaptions words={payload.words ?? []} />
    </AbsoluteFill>
  );
};
>
      <Img
        src={staticFile("somerton_code.jpg")}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.2,
          filter: "blur(6px) grayscale(100%)",
        }}
      />
      <div style={{ padding: "0 84px", textAlign: "center", zIndex: 2 }}>
        <div
          style={{
            fontSize: 52,
            color: "rgba(229,229,229,0.75)",
            fontWeight: 600,
          }}
        >
          So if he wasn’t a spy,
        </div>
        <div
          style={{
            opacity: line2,
            marginTop: 28,
            fontSize: 64,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.2,
          }}
        >
          what was that code{" "}
          <span style={{ borderBottom: "6px solid #D4A359", paddingBottom: 4 }}>
            really for?
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- MAIN COMPOSITION ---------- */
export const SomertonMan: React.FC = () => {
  const timing = useMemo(() => {
    const words = payload.words ?? [];
    const s2 = findWordStart(words, "inside", 10.0);
    const s3 = findWordStart(words, "months", 18.0, s2);
    const s4 = findWordStart(words, "seventy", 28.0, s3);
    const s5 = findWordStart(words, "wasn't", 39.0, s4);
    const end = Math.max(payload.duration || 45, s5 + 4.5) + 1.2;

    const injuriesSec = findWordStart(words, "injuries", 3.6, 0);
    const poisonSec = findWordStart(words, "poison", 4.6, injuriesSec);
    const labelsSec = findWordStart(words, "label", 5.8, poisonSec);
    const codeSwitchSec = findWordStart(words, "cover", s3 + 4.0, s3);

    return {
      s1: { from: 0, durationInFrames: secToFrames(s2) },
      s2: { from: secToFrames(s2), durationInFrames: secToFrames(s3 - s2) },
      s3: { from: secToFrames(s3), durationInFrames: secToFrames(s4 - s3) },
      s4: { from: secToFrames(s4), durationInFrames: secToFrames(s5 - s4) },
      s5: { from: secToFrames(s5), durationInFrames: secToFrames(end - s5) },
      injuriesFrame: secToFrames(injuriesSec),
      poisonFrame: secToFrames(poisonSec),
      labelsFrame: secToFrames(labelsSec),
      codeSwitchFrame: secToFrames(codeSwitchSec - s3),
    };
  }, []);

  return (
    <AbsoluteFill style={BG_STYLE}>
      <Audio src={staticFile(payload.audio || "voiceover.mp3")} />

      <Sequence from={timing.s1.from} durationInFrames={timing.s1.durationInFrames}>
        <Scene1Beach
          injuriesFrame={timing.injuriesFrame}
          poisonFrame={timing.poisonFrame}
          labelsFrame={timing.labelsFrame}
        />
      </Sequence>
      <Sequence from={timing.s2.from} durationInFrames={timing.s2.durationInFrames}>
        <Scene2Scrap />
      </Sequence>
      <Sequence from={timing.s3.from} durationInFrames={timing.s3.durationInFrames}>
        <Scene3EvidenceAndCode codeSwitchFrame={timing.codeSwitchFrame} />
      </Sequence>
      <Sequence from={timing.s4.from} durationInFrames={timing.s4.durationInFrames}>
        <Scene4Cast />
      </Sequence>
      <Sequence from={timing.s5.from} durationInFrames={timing.s5.durationInFrames}>
        <Scene5Question />
      </Sequence>

      <KaraokeCaptions words={payload.words ?? []} />
    </AbsoluteFill>
  );
};
