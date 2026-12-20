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
  stripBg: "rgba(15, 15, 17, 0.88)",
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

interface SceneArcConfig {
  scales: [number, number, number, number];
  panX: [number, number, number, number];
  panY: [number, number, number, number];
  rotZ: [number, number, number, number];
  tiltX?: [number, number];
  tiltY?: [number, number];
}

const useSceneArc = (config: SceneArcConfig) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(durationInFrames, 1);
  const stops = [0, d * 0.25, d * 0.72, d];

  const opts = {
    extrapolateLeft: "clamp" as const,
    extrapolateRight: "clamp" as const,
    easing: Easing.inOut(Easing.cubic),
  };

  const scale = interpolate(frame, stops, config.scales, opts);
  const panX = interpolate(frame, stops, config.panX, opts) + Math.sin(frame / 34) * 6;
  const panY = interpolate(frame, stops, config.panY, opts) + Math.cos(frame / 28) * 5;
  const rotZ = interpolate(frame, stops, config.rotZ, opts) + Math.sin(frame / 42) * 0.45;

  const tiltX = config.tiltX
    ? interpolate(frame, [0, Math.min(28, d * 0.35)], config.tiltX, {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  const tiltY = config.tiltY
    ? interpolate(frame, [0, Math.min(28, d * 0.35)], config.tiltY, {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  return { scale, panX, panY, rotZ, tiltX, tiltY };
};

/* ---------- REUSABLE DOCUMENTARY MODULES ---------- */

const EvidenceStrip: React.FC<{
  items: { label: string; value: string; accent?: string }[];
  startFrame?: number;
  top: number;
  shiftX?: number;
}> = ({ items, startFrame = 10, top, shiftX = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 22, mass: 0.85 },
  });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 72,
        right: 72,
        display: "grid",
        gridTemplateColumns: `repeat(${items.length}, 1fr)`,
        gap: 12,
        opacity: interpolate(progress, [0, 1], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        transform: `translate3d(${shiftX}px, ${interpolate(
          progress,
          [0, 1],
          [18, 0]
        )}px, 35px)`,
      }}
    >
      {items.map((item, idx) => (
        <div
          key={`${item.label}-${idx}`}
          style={{
            background: TOKENS.stripBg,
            backdropFilter: "blur(6px)",
            border: "1px solid rgba(229,229,229,0.12)",
            borderTop: `3px solid ${item.accent ?? TOKENS.amber}`,
            padding: "12px 16px",
            boxShadow: "0 12px 28px rgba(0,0,0,0.6)",
          }}
        >
          <div
            style={{
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: TOKENS.muted,
              textTransform: "uppercase",
            }}
          >
            {item.label}
          </div>
          <div
            style={{
              marginTop: 4,
              fontSize: 24,
              fontWeight: 800,
              color: TOKENS.ink,
              letterSpacing: "0.02em",
              lineHeight: 1.15,
            }}
          >
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
};

const TimelineBar: React.FC<{
  fromYear: string;
  toYear: string;
  note: string;
  startFrame?: number;
  top: number;
}> = ({ fromYear, toYear, note, startFrame = 18, top }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [startFrame, startFrame + 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const textOpacity = interpolate(frame, [startFrame + 14, startFrame + 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 110,
        right: 110,
        transform: "translateZ(40px)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 26,
          fontWeight: 900,
          letterSpacing: "0.12em",
          color: TOKENS.amber,
        }}
      >
        <span>{fromYear}</span>
        <span
          style={{
            opacity: textOpacity,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: "0.16em",
            color: TOKENS.ink,
            background: "rgba(15,15,17,0.9)",
            padding: "4px 12px",
            border: `1px solid ${TOKENS.amber}`,
          }}
        >
          {note}
        </span>
        <span style={{ opacity: textOpacity }}>{toYear}</span>
      </div>
      <svg width="100%" height="14" viewBox="0 0 860 14" style={{ marginTop: 8 }}>
        <line
          x1="0"
          y1="7"
          x2="860"
          y2="7"
          stroke="rgba(229,229,229,0.2)"
          strokeWidth="3"
        />
        <line
          x1="0"
          y1="7"
          x2={860 * draw}
          y2="7"
          stroke={TOKENS.amber}
          strokeWidth="4"
        />
        <circle cx="8" cy="7" r="6" fill={TOKENS.amber} />
        <circle cx={Math.max(8, 860 * draw - 6)} cy="7" r="6" fill={TOKENS.amber} />
      </svg>
    </div>
  );
};

const CalloutPin: React.FC<{
  label: string;
  x: number;
  y: number;
  dx?: number;
  dy?: number;
  startFrame?: number;
  color?: string;
}> = ({ label, x, y, dx = 90, dy = -48, startFrame = 16, color = TOKENS.amber }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [startFrame, startFrame + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const labelOpacity = interpolate(frame, [startFrame + 10, startFrame + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const endX = x + dx;
  const endY = y + dy;
  const lineLen = Math.hypot(dx, dy);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        transform: "translateZ(45px)",
      }}
    >
      <svg
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0, overflow: "visible" }}
      >
        <circle cx={x} cy={y} r={7} fill={color} opacity={draw} />
        <line
          x1={x}
          y1={y}
          x2={endX}
          y2={endY}
          stroke={color}
          strokeWidth={3}
          strokeDasharray={lineLen}
          strokeDashoffset={lineLen * (1 - draw)}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: dx >= 0 ? endX + 8 : undefined,
          right: dx < 0 ? `calc(100% - ${endX - 8}px)` : undefined,
          top: endY - 18,
          opacity: labelOpacity,
          background: "rgba(15,15,17,0.92)",
          border: `1px solid ${color}`,
          padding: "5px 12px",
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: "0.1em",
          color: TOKENS.ink,
          whiteSpace: "nowrap",
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>
    </div>
  );
};

/* ---------- SHARED ATMOSPHERE & FRAME ---------- */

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
  counterX?: number;
  counterY?: number;
  opacity?: number;
}> = ({ src, counterX = 0, counterY = 0, opacity = 0.28 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [1.18, 1.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: "translateZ(-120px) scale(1.12)",
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${-counterX * 0.45}px, ${-counterY * 0.45}px) scale(${scale})`,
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
  const { fps } = useVideoConfig();

  const arc = useSceneArc({
    scales: [1.14, 1.05, 1.11, 1.18],
    panX: [24, -12, -32, -48],
    panY: [0, -8, 6, -12],
    rotZ: [0, -0.4, 0.3, 0],
  });

  const bracketProgress = interpolate(frame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tag1 = spring({ frame: frame - injuriesFrame, fps, config: { damping: 20, mass: 0.85 } });
  const tag2 = spring({ frame: frame - poisonFrame, fps, config: { damping: 20, mass: 0.85 } });
  const tag3 = spring({ frame: frame - labelsFrame, fps, config: { damping: 20, mass: 0.85 } });
  const strikeW = interpolate(frame, [labelsFrame + 6, labelsFrame + 28], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const stampStyle = (progress: number, accent: string, isActive: boolean): React.CSSProperties => ({
    opacity: interpolate(progress, [0, 1], [0, isActive ? 1 : 0.72], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    transform: `translateX(${interpolate(progress, [0, 1], [-30, 0])}px) scale(${
      isActive ? 1.03 : 1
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
      <ParallaxBackdrop
        src="somerton_beach_1948.jpg"
        counterX={arc.panX}
        counterY={arc.panY}
        opacity={0.34}
      />
      <Img
        src={staticFile("somerton_beach_1948.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "grayscale(100%) contrast(1.16) brightness(0.56)",
          transform: `translate3d(${arc.panX}px, ${arc.panY}px, 0) rotateZ(${arc.rotZ}deg) scale(${arc.scale})`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(15,15,17,0.72) 0%, rgba(15,15,17,0.16) 44%, rgba(15,15,17,0.94) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 320,
          left: 72,
          right: 72,
          height: 670,
          transformStyle: "preserve-3d",
          transform: `translate3d(${arc.panX * 0.25}px, ${arc.panY * 0.35}px, 0)`,
        }}
      >
        <CornerBrackets width={936} height={670} progress={bracketProgress} />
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
            top: 86,
            left: 44,
            display: "flex",
            flexDirection: "column",
            gap: 22,
            transform: "translateZ(35px)",
          }}
        >
          <div style={stampStyle(tag1, TOKENS.amber, frame < poisonFrame)}>INJURIES: NONE</div>
          <div style={stampStyle(tag2, TOKENS.amber, frame >= poisonFrame && frame < labelsFrame)}>
            TOXICOLOGY: NEGATIVE
          </div>
          <div style={{ ...stampStyle(tag3, TOKENS.crimson, frame >= labelsFrame), position: "relative" }}>
            LABELS: REMOVED
            <svg width="100%" height="6" style={{ position: "absolute", left: 0, top: "50%" }}>
              <line x1="0" y1="3" x2={`${strikeW}%`} y2="3" stroke={TOKENS.crimson} strokeWidth="6" />
            </svg>
          </div>
        </div>
      </div>

      <EvidenceStrip
        top={1030}
        startFrame={14}
        shiftX={arc.panX * -0.15}
        items={[
          { label: "Found", value: "DEC 1, 1948 • 6:30 AM" },
          { label: "Est. Age", value: "40–45 YRS • 180 CM" },
          { label: "Pockets", value: "BUS & TRAIN STUBS", accent: TOKENS.crimson },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 2: The Hidden Scrap ---------- */
const Scene2Scrap: React.FC = () => {
  const frame = useCurrentFrame();
  const arc = useSceneArc({
    scales: [1.08, 1.01, 1.12, 1.05],
    panX: [-18, 8, -10, 14],
    panY: [22, 0, -18, -8],
    rotZ: [-5.5, -2.2, -1.1, -2.6],
    tiltX: [8, 0],
    tiltY: [-6, 0],
  });

  const sweep = interpolate(frame, [58, 94], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardOpacity = interpolate(frame, [90, 116], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ ...BASE_STYLE, ...STAGE_3D }}>
      <ParallaxBackdrop
        src="tamam_shud_scrap.jpg"
        counterX={arc.panX}
        counterY={arc.panY}
        opacity={0.28}
      />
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
            transform: `translate3d(${arc.panX}px, ${arc.panY}px, 0) rotateX(${arc.tiltX}deg) rotateY(${arc.tiltY}deg) rotateZ(${arc.rotZ}deg) scale(${arc.scale})`,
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
            EXHIBIT A // TAMÁM SHUD
          </div>
          <Img
            src={staticFile("tamam_shud_scrap.jpg")}
            style={{ width: 790, height: 490, objectFit: "contain", display: "block" }}
          />
          <CalloutPin label="Torn final line" x={580} y={380} dx={-150} dy={-110} startFrame={22} />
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
          top: 905,
          left: 64,
          right: 64,
          textAlign: "center",
          transform: "translateZ(35px)",
        }}
      >
        <div
          style={{
            opacity: cardOpacity,
            fontSize: 64,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.08,
            letterSpacing: 1,
          }}
        >
          “IT IS FINISHED.”
        </div>
      </div>

      <EvidenceStrip
        top={1030}
        startFrame={16}
        items={[
          { label: "Source Book", value: "1859 ED. RUBÁIYÁT" },
          { label: "Hidden In", value: "SEWN FOB POCKET" },
          { label: "Page Ref", value: "FINAL STANZA • LINE 70" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 3: The Suitcase Evidence & The Code ---------- */
const Scene3EvidenceAndCode: React.FC<{ codeSwitchFrame: number }> = ({ codeSwitchFrame }) => {
  const frame = useCurrentFrame();
  const showCode = frame >= codeSwitchFrame;
  const localFrame = Math.max(0, frame - (showCode ? codeSwitchFrame : 0));

  const arc = useSceneArc({
    scales: showCode ? [1.08, 1.02, 1.12, 1.16] : [1.05, 1.0, 1.07, 1.1],
    panX: showCode ? [16, 0, -14, -22] : [-20, 6, 18, 26],
    panY: [10, 0, -10, -14],
    rotZ: showCode ? [-0.6, 0.2, -0.3, 0] : [0.8, -0.3, 0.4, 0],
  });

  const bracketProgress = interpolate(localFrame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ ...BASE_STYLE, ...STAGE_3D }}>
      <ParallaxBackdrop
        src={showCode ? "somerton_code.jpg" : "suitcase_evidence.jpg"}
        counterX={arc.panX}
        counterY={arc.panY}
        opacity={0.25}
      />
      <div
        style={{
          position: "absolute",
          top: 320,
          left: 84,
          right: 84,
          height: 640,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: TOKENS.paperFrame,
          border: "1px solid rgba(229,229,229,0.14)",
          transformStyle: "preserve-3d",
          transform: `translate3d(${arc.panX}px, ${arc.panY}px, 0) rotateZ(${arc.rotZ}deg) scale(${arc.scale})`,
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
          height={640}
          progress={bracketProgress}
          color={showCode ? TOKENS.crimson : TOKENS.amber}
        />
        <Img
          src={staticFile(showCode ? "somerton_code.jpg" : "suitcase_evidence.jpg")}
          style={{
            width: showCode ? 820 : 660,
            maxHeight: 520,
            objectFit: "contain",
            filter: showCode ? "contrast(1.26)" : "contrast(1.08)",
          }}
        />
        {showCode ? (
          <CalloutPin
            label="Line 2 crossed out"
            x={470}
            y={255}
            dx={120}
            dy={-80}
            startFrame={codeSwitchFrame + 16}
            color={TOKENS.crimson}
          />
        ) : (
          <CalloutPin label="Razor-cut tags" x={420} y={320} dx={120} dy={-90} startFrame={18} />
        )}
      </div>

      {!showCode ? (
        <EvidenceStrip
          top={1030}
          startFrame={14}
          items={[
            { label: "Checked", value: "NOV 30 • ADELAIDE STN" },
            { label: "Key Clue", value: "BARBOUR ORANGE THREAD" },
            { label: "Tags", value: "ALL REMOVED", accent: TOKENS.crimson },
          ]}
        />
      ) : (
        <EvidenceStrip
          top={1030}
          startFrame={codeSwitchFrame + 10}
          items={[
            { label: "Format", value: "5 LINES • 50+ LETTERS", accent: TOKENS.crimson },
            { label: "Agencies", value: "ASIO & NSA FAILED", accent: TOKENS.crimson },
            { label: "Status", value: "UNDECIPHERED", accent: TOKENS.crimson },
          ]}
        />
      )}
    </AbsoluteFill>
  );
};

/* ---------- SCENE 4: Spy Theory vs. DNA Reality ---------- */
const Scene4Cast: React.FC = () => {
  const frame = useCurrentFrame();
  const arc = useSceneArc({
    scales: [1.16, 1.06, 1.0, 1.06],
    panX: [0, -14, 10, 0],
    panY: [18, 0, -12, -6],
    rotZ: [-0.8, 0.3, -0.2, 0],
  });

  const bracketProgress = interpolate(frame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dnaIn = interpolate(frame, [74, 102], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ ...BASE_STYLE, ...STAGE_3D }}>
      <ParallaxBackdrop
        src="plaster_cast_carl_webb.jpg"
        counterX={arc.panX}
        counterY={arc.panY}
        opacity={0.26}
      />

      <div
        style={{
          position: "absolute",
          top: 295,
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
            width: 620,
            height: 560,
            transform: `translate3d(${arc.panX}px, ${arc.panY}px, 0) rotateZ(${arc.rotZ}deg) scale(${arc.scale})`,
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
            <span style={{ fontSize: 30, letterSpacing: "0.14em", fontWeight: 800, color: TOKENS.amber }}>
              CAST #1948
            </span>
            <span
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: dnaIn > 0.25 ? TOKENS.amber : TOKENS.muted,
              }}
            >
              {dnaIn > 0.25 ? "IDENTITY MATCHED" : "UNIDENTIFIED"}
            </span>
          </div>

          <CornerBrackets width={620} height={560} progress={bracketProgress} />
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
          <CalloutPin label="Post-mortem cast" x={330} y={240} dx={150} dy={-65} startFrame={18} />
        </div>
      </div>

      <TimelineBar fromYear="1948" toYear="2022" note="74 YEARS UNNAMED" startFrame={22} top={900} />

      <EvidenceStrip
        top={1030}
        startFrame={74}
        items={[
          { label: "Identified As", value: "CARL WEBB" },
          { label: "Born", value: "NOV 16, 1905 • VIC" },
          { label: "Profession", value: "ELECTRICAL ENGINEER" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 5: The Unanswered Question ---------- */
const Scene5Question: React.FC = () => {
  const frame = useCurrentFrame();
  const arc = useSceneArc({
    scales: [1.0, 1.04, 1.02, 1.07],
    panX: [-16, 0, 14, 24],
    panY: [10, 0, -10, -18],
    rotZ: [0, -0.3, 0.2, 0],
  });
  const line2 = interpolate(frame, [22, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ ...BASE_STYLE, ...STAGE_3D }}>
      <ParallaxBackdrop
        src="somerton_code.jpg"
        counterX={arc.panX}
        counterY={arc.panY}
        opacity={0.34}
      />
      <div
        style={{
          position: "absolute",
          top: 420,
          left: 72,
          right: 72,
          textAlign: "center",
          transform: `translate3d(${arc.panX * 0.4}px, ${arc.panY * 0.6}px, 35px) scale(${arc.scale})`,
        }}
      >
        <div style={{ fontSize: 48, color: "rgba(229,229,229,0.8)", fontWeight: 600 }}>
          So if he wasn’t a spy,
        </div>
        <div
          style={{
            opacity: line2,
            marginTop: 26,
            fontSize: 68,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.12,
          }}
        >
          what was that code{" "}
          <span style={{ borderBottom: `6px solid ${TOKENS.amber}`, paddingBottom: 6 }}>
            really for?
          </span>
        </div>
      </div>

      <EvidenceStrip
        top={1030}
        startFrame={16}
        items={[
          { label: "Cipher", value: "STILL UNSOLVED", accent: TOKENS.crimson },
          { label: "Cause of Death", value: "UNDETERMINED", accent: TOKENS.crimson },
        ]}
      />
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
