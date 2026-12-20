import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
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

const TOKENS = {
  bg: "#0F0F11",
  ink: "#E5E5E5",
  muted: "#8A8F98",
  amber: "#D4A359",
  crimson: "#9E2A2B",
  paperFrame: "rgba(20, 20, 24, 0.92)",
};

const BASE_STYLE: React.CSSProperties = {
  backgroundColor: TOKENS.bg,
  color: TOKENS.ink,
  fontFamily: "'Inter', system-ui, sans-serif",
  overflow: "hidden",
};

const ParallaxBackdrop: React.FC<{
  src: string;
  driftRange?: [number, number];
  opacity?: number;
}> = ({ src, driftRange = [-24, 24], opacity = 0.24 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const y = interpolate(frame, [0, durationInFrames], driftRange, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const scale = interpolate(frame, [0, durationInFrames], [1.14, 1.24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translateY(${y}px) scale(${scale})`,
          filter: "grayscale(100%) blur(18px) contrast(1.15)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(15,15,17,0.2) 0%, rgba(15,15,17,0.92) 82%)",
        }}
      />
    </AbsoluteFill>
  );
};

const CornerBrackets: React.FC<{
  width: number;
  height: number;
  progress: number;
  color?: string;
}> = ({ width, height, progress, color = TOKENS.amber }) => {
  const arm = Math.min(width, height) * 0.14;
  const perimeter = arm * 8;
  const dashOffset = perimeter * (1 - progress);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
      }}
    >
      <path
        d={`M 0 ${arm} V 0 H ${arm}
            M ${width - arm} 0 H ${width} V ${arm}
            M 0 ${height - arm} V ${height} H ${arm}
            M ${width - arm} ${height} H ${width} V ${height - arm}`}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeDasharray={perimeter}
        strokeDashoffset={dashOffset}
      />
    </svg>
  );
};

/* ---------- SCENE 1: The Body on the Seawall ---------- */
const Scene1Beach: React.FC<{
  injuriesFrame: number;
  poisonFrame: number;
  labelsFrame: number;
}> = ({ injuriesFrame, poisonFrame, labelsFrame }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const heroScale = interpolate(frame, [0, durationInFrames], [1.03, 1.13], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const heroPanX = interpolate(frame, [0, durationInFrames], [0, -28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const bracketProgress = interpolate(frame, [0, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tag1 = spring({
    frame: frame - injuriesFrame,
    fps,
    config: { damping: 22, mass: 0.9 },
  });
  const tag2 = spring({
    frame: frame - poisonFrame,
    fps,
    config: { damping: 22, mass: 0.9 },
  });
  const tag3 = spring({
    frame: frame - labelsFrame,
    fps,
    config: { damping: 22, mass: 0.9 },
  });
  const strikeW = interpolate(frame, [labelsFrame + 6, labelsFrame + 32], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const stampStyle = (progress: number, accent: string): React.CSSProperties => ({
    opacity: interpolate(progress, [0, 1], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    transform: `translateX(${interpolate(progress, [0, 1], [-26, 0])}px)`,
    fontSize: 32,
    fontWeight: 700,
    letterSpacing: 1.5,
    background: "rgba(15,15,17,0.86)",
    backdropFilter: "blur(6px)",
    padding: "12px 22px",
    borderLeft: `4px solid ${accent}`,
  });

  return (
    <AbsoluteFill style={BASE_STYLE}>
      <ParallaxBackdrop src="somerton_beach_1948.jpg" driftRange={[-18, 18]} opacity={0.35} />
      <Img
        src={staticFile("somerton_beach_1948.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "grayscale(100%) contrast(1.14) brightness(0.58)",
          transform: `translateX(${heroPanX}px) scale(${heroScale})`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(15,15,17,0.72) 0%, rgba(15,15,17,0.18) 45%, rgba(15,15,17,0.92) 100%)",
        }}
      />

      <div style={{ position: "absolute", top: 96, left: 64, right: 64, height: 1120 }}>
        <CornerBrackets width={952} height={1120} progress={bracketProgress} />
      </div>

      <div
        style={{
          position: "absolute",
          top: 128,
          left: 96,
          fontSize: 26,
          letterSpacing: 5,
          fontWeight: 700,
          color: TOKENS.amber,
        }}
      >
        CASE #1948-SA // ADELAIDE
      </div>

      <div
        style={{
          position: "absolute",
          top: 230,
          left: 96,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div style={stampStyle(tag1, TOKENS.amber)}>INJURIES: NONE</div>
        <div style={stampStyle(tag2, TOKENS.amber)}>TOXICOLOGY: NEGATIVE</div>
        <div style={{ ...stampStyle(tag3, TOKENS.crimson), position: "relative" }}>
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
              stroke={TOKENS.crimson}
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

  const settleRotate = interpolate(frame, [0, 28], [-5.2, -2.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sweep = interpolate(frame, [70, 108], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardOpacity = interpolate(frame, [112, 140], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={BASE_STYLE}>
      <ParallaxBackdrop src="tamam_shud_scrap.jpg" opacity={0.26} />
      <div
        style={{
          position: "absolute",
          top: 250,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            padding: 20,
            background: TOKENS.paperFrame,
            border: "1px solid rgba(212,163,89,0.32)",
            transform: `rotate(${settleRotate}deg) scale(${zoom})`,
            boxShadow: "0 28px 80px rgba(0,0,0,0.88)",
          }}
        >
          <Img
            src={staticFile("tamam_shud_scrap.jpg")}
            style={{
              width: 780,
              height: 540,
              objectFit: "contain",
              display: "block",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 20,
              right: 20,
              bottom: 34,
              height: 46,
              width: `${sweep * 0.94}%`,
              background:
                "linear-gradient(90deg, rgba(212,163,89,0.12), rgba(212,163,89,0.36))",
            }}
          />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 930,
          left: 64,
          right: 64,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 5, color: TOKENS.muted }}>
          PERSIAN // TAMÁM SHUD
        </div>
        <div
          style={{
            opacity: cardOpacity,
            marginTop: 14,
            fontSize: 56,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: 1,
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
  const { durationInFrames } = useVideoConfig();
  const showCode = frame >= codeSwitchFrame;

  const localFrame = Math.max(0, frame - (showCode ? codeSwitchFrame : 0));
  const motionScale = interpolate(
    frame,
    [0, durationInFrames],
    showCode ? [1.02, 1.09] : [1.0, 1.07],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const bracketProgress = interpolate(localFrame, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badgeOpacity = interpolate(localFrame, [32, 54], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={BASE_STYLE}>
      <ParallaxBackdrop
        src={showCode ? "somerton_code.jpg" : "suitcase_evidence.jpg"}
        opacity={0.22}
      />
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 88,
          right: 88,
          height: 760,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: TOKENS.paperFrame,
          border: "1px solid rgba(229,229,229,0.12)",
          transform: `scale(${motionScale})`,
          boxShadow: "0 28px 80px rgba(0,0,0,0.86)",
        }}
      >
        <CornerBrackets
          width={904}
          height={760}
          progress={bracketProgress}
          color={showCode ? TOKENS.crimson : TOKENS.amber}
        />
        <Img
          src={staticFile(showCode ? "somerton_code.jpg" : "suitcase_evidence.jpg")}
          style={{
            width: showCode ? 810 : 650,
            maxHeight: 590,
            objectFit: "contain",
            filter: showCode ? "contrast(1.24)" : "contrast(1.06)",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: 1038,
          left: 64,
          right: 64,
          textAlign: "center",
        }}
      >
        {!showCode ? (
          <div style={{ fontSize: 28, letterSpacing: 4, color: TOKENS.muted }}>
            POLICE EVIDENCE // ADELAIDE
          </div>
        ) : (
          <div
            style={{
              opacity: badgeOpacity,
              display: "inline-block",
              padding: "12px 28px",
              border: `2px solid ${TOKENS.crimson}`,
              background: "rgba(158,42,43,0.18)",
              color: TOKENS.ink,
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: 4,
            }}
          >
            STATUS: UNDECIPHERED
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 4: Spy Theory vs. DNA Reality ---------- */
const Scene4Cast: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [1.1, 1.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dnaIn = interpolate(frame, [95, 122], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={BASE_STYLE}>
      <ParallaxBackdrop src="plaster_cast_carl_webb.jpg" opacity={0.25} />

      <div
        style={{
          position: "absolute",
          top: 112,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 4, color: TOKENS.amber }}>
          ARCHIVE // CAST #1948
        </div>
        <div style={{ textAlign: "right" }}>
          <div
            style={{
              fontSize: 26,
              color: TOKENS.muted,
              textDecoration: dnaIn > 0.25 ? "line-through" : "none",
            }}
          >
            1948–2022: UNIDENTIFIED
          </div>
          <div
            style={{
              opacity: dnaIn,
              fontSize: 30,
              fontWeight: 800,
              color: TOKENS.amber,
              marginTop: 4,
            }}
          >
            2022 // DNA MATCH
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 224,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Img
          src={staticFile("plaster_cast_carl_webb.jpg")}
          style={{
            width: 680,
            height: 730,
            objectFit: "cover",
            transform: `scale(${scale})`,
            filter: "grayscale(72%) contrast(1.12)",
            border: "1px solid rgba(229,229,229,0.16)",
            boxShadow: "0 28px 75px rgba(0,0,0,0.88)",
          }}
        />
      </div>

      <div
        style={{
          opacity: dnaIn,
          position: "absolute",
          top: 1004,
          left: 64,
          right: 64,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 56, fontWeight: 900, letterSpacing: 3 }}>
          CARL WEBB
        </div>
        <div style={{ fontSize: 29, color: TOKENS.muted, marginTop: 8 }}>
          Electrical Engineer • Melbourne
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 5: The Unanswered Question ---------- */
const Scene5Question: React.FC = () => {
  const frame = useCurrentFrame();
  const line2 = interpolate(frame, [30, 58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={BASE_STYLE}>
      <ParallaxBackdrop src="somerton_code.jpg" driftRange={[-32, 12]} opacity={0.32} />
      <div
        style={{
          position: "absolute",
          top: 410,
          left: 72,
          right: 72,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 48,
            color: "rgba(229,229,229,0.78)",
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
            lineHeight: 1.18,
          }}
        >
          what was that code{" "}
          <span
            style={{
              borderBottom: `6px solid ${TOKENS.amber}`,
              paddingBottom: 6,
            }}
          >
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
    <AbsoluteFill style={BASE_STYLE}>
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
