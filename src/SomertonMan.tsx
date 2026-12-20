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
  paperFrame: "rgba(20, 20, 24, 0.94)",
};

const BASE_STYLE: React.CSSProperties = {
  backgroundColor: TOKENS.bg,
  color: TOKENS.ink,
  fontFamily: "'Inter', system-ui, sans-serif",
  overflow: "hidden",
};

const STAGE_3D: React.CSSProperties = {
  perspective: 1200,
  transformStyle: "preserve-3d",
};

const FilmGrainOverlay: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      opacity: 0.06,
      backgroundImage:
        "repeating-linear-gradient(0deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 1px, transparent 1px, transparent 4px)",
    }}
  />
);

const ParallaxBackdrop: React.FC<{
  src: string;
  driftRange?: [number, number];
  opacity?: number;
}> = ({ src, driftRange = [-28, 28], opacity = 0.28 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const y = interpolate(frame, [0, durationInFrames], driftRange, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const x = Math.sin(frame / 48) * 14;
  const scale = interpolate(frame, [0, durationInFrames], [1.16, 1.28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: "translateZ(-120px) scale(1.1)",
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${x}px, ${y}px) scale(${scale})`,
          filter: "grayscale(100%) blur(18px) contrast(1.18)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 44%, rgba(15,15,17,0.18) 0%, rgba(15,15,17,0.92) 80%)",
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
        transform: "translateZ(40px)",
      }}
    >
      <path
        d={`M 0 ${arm} V 0 H ${arm}
            M ${width - arm} 0 H ${width} V ${arm}
            M 0 ${height - arm} V ${height} H ${arm}
            M ${width - arm} ${height} H ${width} V ${height - arm}`}
        fill="none"
        stroke={color}
        strokeWidth={4}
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

  const heroScale = interpolate(
    frame,
    [0, 26, durationInFrames * 0.65, durationInFrames],
    [1.12, 1.04, 1.08, 1.16],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    }
  );
  const heroPanX = interpolate(frame, [0, durationInFrames], [10, -34], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const driftY = Math.sin(frame / 28) * 5;
  const bracketProgress = interpolate(frame, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tag1 = spring({
    frame: frame - injuriesFrame,
    fps,
    config: { damping: 20, mass: 0.85 },
  });
  const tag2 = spring({
    frame: frame - poisonFrame,
    fps,
    config: { damping: 20, mass: 0.85 },
  });
  const tag3 = spring({
    frame: frame - labelsFrame,
    fps,
    config: { damping: 20, mass: 0.85 },
  });
  const strikeW = interpolate(frame, [labelsFrame + 6, labelsFrame + 30], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const stampStyle = (
    progress: number,
    accent: string,
    isActive: boolean
  ): React.CSSProperties => ({
    opacity: interpolate(progress, [0, 1], [0, isActive ? 1 : 0.72], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    transform: `translateX(${interpolate(progress, [0, 1], [-30, 0])}px) scale(${
      isActive ? 1.02 : 1
    })`,
    fontSize: 36,
    fontWeight: 800,
    letterSpacing: 1.8,
    background: "rgba(15,15,17,0.88)",
    backdropFilter: "blur(6px)",
    padding: "14px 26px",
    borderLeft: `5px solid ${accent}`,
    boxShadow: "0 14px 36px rgba(0,0,0,0.65)",
  });

  return (
    <AbsoluteFill style={{ ...BASE_STYLE, ...STAGE_3D }}>
      <ParallaxBackdrop src="somerton_beach_1948.jpg" driftRange={[-20, 20]} opacity={0.34} />
      <Img
        src={staticFile("somerton_beach_1948.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "grayscale(100%) contrast(1.16) brightness(0.56)",
          transform: `translate(${heroPanX}px, ${driftY}px) scale(${heroScale})`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(15,15,17,0.72) 0%, rgba(15,15,17,0.16) 44%, rgba(15,15,17,0.94) 100%)",
        }}
      />

      {/* Eye-level dossier frame */}
      <div
        style={{
          position: "absolute",
          top: 320,
          left: 72,
          right: 72,
          height: 820,
          transformStyle: "preserve-3d",
          transform: `translateY(${driftY * 0.6}px)`,
        }}
      >
        <CornerBrackets width={936} height={820} progress={bracketProgress} />

        {/* Card-attached kicker */}
        <div
          style={{
            position: "absolute",
            top: -50,
            left: 0,
            fontSize: 32,
            letterSpacing: "0.16em",
            fontWeight: 800,
            color: TOKENS.amber,
            transform: "translateZ(40px)",
          }}
        >
          CASE #1948-SA // ADELAIDE
        </div>

        <div
          style={{
            position: "absolute",
            top: 90,
            left: 44,
            display: "flex",
            flexDirection: "column",
            gap: 22,
            transform: "translateZ(35px)",
          }}
        >
          <div style={stampStyle(tag1, TOKENS.amber, frame < poisonFrame)}>
            INJURIES: NONE
          </div>
          <div
            style={stampStyle(
              tag2,
              TOKENS.amber,
              frame >= poisonFrame && frame < labelsFrame
            )}
          >
            TOXICOLOGY: NEGATIVE
          </div>
          <div
            style={{
              ...stampStyle(tag3, TOKENS.crimson, frame >= labelsFrame),
              position: "relative",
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
                stroke={TOKENS.crimson}
                strokeWidth="6"
              />
            </svg>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 2: The Hidden Scrap ---------- */
const Scene2Scrap: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const tiltX = interpolate(frame, [0, 26], [7, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const tiltY = interpolate(frame, [0, 26], [-5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const settleZ =
    interpolate(frame, [0, 28], [-5.2, -1.6], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }) +
    Math.cos(frame / 36) * 0.55;

  const zoom = interpolate(
    frame,
    [0, 26, durationInFrames * 0.65, durationInFrames],
    [1.06, 1.0, 1.05, 1.13],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    }
  );
  const driftY = Math.sin(frame / 30) * 6;
  const sweep = interpolate(frame, [70, 108], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardOpacity = interpolate(frame, [106, 134], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ ...BASE_STYLE, ...STAGE_3D }}>
      <ParallaxBackdrop src="tamam_shud_scrap.jpg" opacity={0.28} />
      <div
        style={{
          position: "absolute",
          top: 340,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transformStyle: "preserve-3d",
        }}
      >
        <div
          style={{
            position: "relative",
            padding: 20,
            background: TOKENS.paperFrame,
            border: "1px solid rgba(212,163,89,0.36)",
            transform: `translateY(${driftY}px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotateZ(${settleZ}deg) scale(${zoom})`,
            boxShadow: "0 32px 90px rgba(0,0,0,0.9)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -48,
              left: 0,
              fontSize: 30,
              letterSpacing: "0.16em",
              fontWeight: 800,
              color: TOKENS.amber,
            }}
          >
            PERSIAN // TAMÁM SHUD
          </div>
          <Img
            src={staticFile("tamam_shud_scrap.jpg")}
            style={{
              width: 790,
              height: 520,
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
                "linear-gradient(90deg, rgba(212,163,89,0.12), rgba(212,163,89,0.38))",
            }}
          />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 960,
          left: 64,
          right: 64,
          textAlign: "center",
          transform: "translateZ(35px)",
        }}
      >
        <div
          style={{
            opacity: cardOpacity,
            fontSize: 68,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.08,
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
    [0, 22, durationInFrames * 0.6, durationInFrames],
    [1.06, 1.0, 1.04, 1.1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    }
  );
  const driftY = Math.sin(frame / 28) * 5;
  const rotZ = Math.cos(frame / 36) * 0.5;
  const bracketProgress = interpolate(localFrame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badgeOpacity = interpolate(localFrame, [28, 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ ...BASE_STYLE, ...STAGE_3D }}>
      <ParallaxBackdrop
        src={showCode ? "somerton_code.jpg" : "suitcase_evidence.jpg"}
        opacity={0.25}
      />
      <div
        style={{
          position: "absolute",
          top: 320,
          left: 84,
          right: 84,
          height: 690,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: TOKENS.paperFrame,
          border: "1px solid rgba(229,229,229,0.14)",
          transformStyle: "preserve-3d",
          transform: `translateY(${driftY}px) rotateZ(${rotZ}deg) scale(${motionScale})`,
          boxShadow: "0 30px 88px rgba(0,0,0,0.88)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -48,
            left: 0,
            fontSize: 30,
            letterSpacing: "0.16em",
            fontWeight: 800,
            color: showCode ? TOKENS.crimson : TOKENS.amber,
            transform: "translateZ(40px)",
          }}
        >
          {showCode ? "CIPHER // RUBAIYAT BACK COVER" : "POLICE EVIDENCE // ADELAIDE"}
        </div>
        <CornerBrackets
          width={912}
          height={690}
          progress={bracketProgress}
          color={showCode ? TOKENS.crimson : TOKENS.amber}
        />
        <Img
          src={staticFile(showCode ? "somerton_code.jpg" : "suitcase_evidence.jpg")}
          style={{
            width: showCode ? 820 : 660,
            maxHeight: 560,
            objectFit: "contain",
            filter: showCode ? "contrast(1.26)" : "contrast(1.08)",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: 1054,
          left: 64,
          right: 64,
          textAlign: "center",
          transform: "translateZ(35px)",
        }}
      >
        {showCode && (
          <div
            style={{
              opacity: badgeOpacity,
              display: "inline-block",
              padding: "14px 32px",
              border: `2px solid ${TOKENS.crimson}`,
              background: "rgba(158,42,43,0.2)",
              color: TOKENS.ink,
              fontSize: 34,
              fontWeight: 800,
              letterSpacing: "0.16em",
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

  const scale = interpolate(
    frame,
    [0, 26, durationInFrames * 0.65, durationInFrames],
    [1.12, 1.03, 1.0, 1.05],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    }
  );
  const driftY = Math.sin(frame / 30) * 5;
  const bracketProgress = interpolate(frame, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dnaIn = interpolate(frame, [90, 118], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ ...BASE_STYLE, ...STAGE_3D }}>
      <ParallaxBackdrop src="plaster_cast_carl_webb.jpg" opacity={0.26} />

      <div
        style={{
          position: "absolute",
          top: 310,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transformStyle: "preserve-3d",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 680,
            height: 680,
            transform: `translateY(${driftY}px) scale(${scale})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -48,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              transform: "translateZ(40px)",
            }}
          >
            <span
              style={{
                fontSize: 30,
                letterSpacing: "0.14em",
                fontWeight: 800,
                color: TOKENS.amber,
              }}
            >
              CAST #1948
            </span>
            <span
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: dnaIn > 0.25 ? TOKENS.amber : TOKENS.muted,
              }}
            >
              {dnaIn > 0.25 ? "2022 // DNA MATCH" : "1948–2022: UNIDENTIFIED"}
            </span>
          </div>

          <CornerBrackets width={680} height={680} progress={bracketProgress} />

          <Img
            src={staticFile("plaster_cast_carl_webb.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "grayscale(72%) contrast(1.14)",
              border: "1px solid rgba(229,229,229,0.16)",
              boxShadow: "0 30px 85px rgba(0,0,0,0.9)",
            }}
          />
        </div>
      </div>

      <div
        style={{
          opacity: dnaIn,
          position: "absolute",
          top: 1030,
          left: 64,
          right: 64,
          textAlign: "center",
          transform: "translateZ(35px)",
        }}
      >
        <div style={{ fontSize: 66, fontWeight: 900, letterSpacing: 3, lineHeight: 1.08 }}>
          CARL WEBB
        </div>
        <div style={{ fontSize: 32, color: TOKENS.muted, marginTop: 10 }}>
          Electrical Engineer • Melbourne
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 5: The Unanswered Question ---------- */
const Scene5Question: React.FC = () => {
  const frame = useCurrentFrame();
  const line2 = interpolate(frame, [28, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const driftY = Math.sin(frame / 32) * 5;

  return (
    <AbsoluteFill style={{ ...BASE_STYLE, ...STAGE_3D }}>
      <ParallaxBackdrop src="somerton_code.jpg" driftRange={[-34, 16]} opacity={0.34} />
      <div
        style={{
          position: "absolute",
          top: 430,
          left: 72,
          right: 72,
          textAlign: "center",
          transform: `translateY(${driftY}px) translateZ(35px)`,
        }}
      >
        <div
          style={{
            fontSize: 50,
            color: "rgba(229,229,229,0.8)",
            fontWeight: 600,
          }}
        >
          So if he wasn’t a spy,
        </div>
        <div
          style={{
            opacity: line2,
            marginTop: 28,
            fontSize: 68,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.12,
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
      <FilmGrainOverlay />
    </AbsoluteFill>
  );
};
