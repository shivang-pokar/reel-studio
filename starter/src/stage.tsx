import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Nunito";
import { Avatar } from "./Avatar";

// STAGE look (2026-11-13 reset, "Claude creations" lane).
// The creation IS the reel: a dark stage, the output in one big panel (~45% of the frame),
// a short title on top, a readable counter under it, and the user's own half-body avatar
// (same as the Light look, but compact) bottom-left with a white speech bubble.
// v2 (user, 2026-11-13): everything scaled down, avatar compact, same avatar as before.
//
// Layout (1080×1920, Instagram safe zone x 60–1020, y 150–1460):
//   title    y 170–320  · 68 px, 2 lines max, ≤ 5 words in the first 3 s
//   panel    y 350–1150 · 800×800, centred (x 140–940)
//   counter  y 1180–1275 · "3/10 Galaxy" (44 px) + 10 segments
//   avatar   x 40, y 1290 · 250 px wide, fades out at the bottom; bubble at x 290, y 1385

const { fontFamily } = loadFont("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });

export const S = {
  bg: "#07070C", ink: "#FFFFFF", mute: "#6C7088", dim: "#2A2C40",
  claude: "#D97757", yellow: "#F6B23E", red: "#E5484D", blue: "#3358B4",
};

export const PANEL = { x: 140, y: 350, w: 800, h: 800 };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type Word = { text: string; start: number; end: number };

// ---------- motion ----------
export const usePop = (at: number, stiff = 200) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping: 14, stiffness: stiff } });
};

export const Pop: React.FC<{ at: number; children: React.ReactNode; y?: number; rot?: number; style?: React.CSSProperties }> = ({ at, children, y = 30, rot = 0, style }) => {
  const p = usePop(at);
  return <div style={{ opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * y}px) scale(${0.85 + 0.15 * p}) rotate(${rot * (1 - p)}deg)`, ...style }}>{children}</div>;
};

// ---------- background: near-black, a slow warm glow behind the panel, twinkling stars ----------
export const StageBg: React.FC<{ glow?: string }> = ({ glow = S.claude }) => {
  const frame = useCurrentFrame();
  const stars = React.useMemo(() => new Array(80).fill(0).map((_, i) => ({
    x: random(`x${i}`) * 1080, y: random(`y${i}`) * 1920, r: 1 + random(`r${i}`) * 2.2, ph: random(`p${i}`) * 6.28,
  })), []);
  const breathe = 0.22 + Math.sin(frame / 40) * 0.05;
  return (
    <AbsoluteFill style={{ background: S.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 38% at 50% 42%, ${glow}${Math.round(breathe * 255).toString(16).padStart(2, "0")}, transparent 70%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.15 + 0.35 * (0.5 + 0.5 * Math.sin(frame / 14 + s.ph))} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- title ----------
export const Accent: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = S.claude }) => (
  <span style={{ color }}>{children}</span>
);

export const Title: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 68 }) => (
  <div style={{ position: "absolute", top: 170, left: 60, right: 60, height: 150, display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", textAlign: "center", fontSize: size, fontWeight: 900, lineHeight: 1.0, letterSpacing: -1, color: S.ink }}>
    {children}
  </div>
);

// ---------- the panel: one big window on the creation ----------
export const Panel: React.FC<{ children: React.ReactNode; glow?: string }> = ({ children, glow = S.claude }) => (
  <div style={{ position: "absolute", left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h, borderRadius: 32, overflow: "hidden", background: "#000", border: "3px solid rgba(255,255,255,.14)", boxShadow: `0 0 70px ${glow}44, 0 24px 60px rgba(0,0,0,.6)` }}>
    {children}
  </div>
);

// A 1080×1080 scene (any component) scaled into `size`, starting at reel frame `start`, entering its own timeline at `offset`.
export const Clip: React.FC<{ C: React.FC; start: number; offset?: number; size: number; len?: number }> = ({ C, start, offset = 0, size, len = 500 }) => (
  <div style={{ width: size, height: size, overflow: "hidden", position: "relative" }}>
    <Sequence from={start - offset} durationInFrames={len + offset} layout="none">
      <div style={{ width: 1080, height: 1080, position: "absolute", left: 0, top: 0, transform: `scale(${size / 1080})`, transformOrigin: "0 0" }}>
        <C />
      </div>
    </Sequence>
  </div>
);

// White flash on every cut, so each new creation lands as an event.
export const CutFlash: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 5], [0.55, 0], clamp);
  return frame >= at && frame < at + 6 ? <AbsoluteFill style={{ background: "#fff", opacity: o }} /> : null;
};

// ---------- counter: "3/10  Galaxy" + segments ----------
export const Counter: React.FC<{ n: number; total: number; label: string; at: number; color?: string }> = ({ n, total, label, at, color = S.claude }) => {
  const p = usePop(at, 260);
  return (
    <div style={{ position: "absolute", top: 1180, left: PANEL.x, right: 1080 - PANEL.x - PANEL.w }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 16, height: 56, transform: `translateY(${(1 - p) * 10}px)`, opacity: n > 0 ? 1 : 0 }}>
        <div style={{ fontSize: 44, fontWeight: 900, color, fontVariantNumeric: "tabular-nums" }}>{n}<span style={{ color: S.mute, fontSize: 30 }}>/{total}</span></div>
        <div style={{ fontSize: 44, fontWeight: 900, color: S.ink, whiteSpace: "nowrap" }}>{label}</div>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        {new Array(total).fill(0).map((_, i) => (
          <div key={i} style={{ flex: 1, height: 10, borderRadius: 6, background: i < n ? (i === n - 1 ? color : "#fff") : S.dim }} />
        ))}
      </div>
    </div>
  );
};

// ---------- the creator: compact half-body avatar + white speech bubble (as in the Light look) ----------
const groupWords = (words: Word[]) => {
  const groups: number[][] = [];
  let cur: number[] = [];
  let chars = 0;
  words.forEach((w, i) => {
    if (cur.length && chars + w.text.length > 18) { groups.push(cur); cur = []; chars = 0; }
    cur.push(i); chars += w.text.length + 1;
    if (cur.length >= 3 || /[.,:?!]$/.test(w.text)) { groups.push(cur); cur = []; chars = 0; }
  });
  if (cur.length) groups.push(cur);
  return groups;
};

export const Sub: React.FC<{ words: Word[]; style: React.CSSProperties }> = ({ words, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const groups = groupWords(words);
  const gi = groups.findIndex((g, k) => t >= words[g[0]].start - 0.08 && (k === groups.length - 1 || t < words[groups[k + 1][0]].start - 0.08));
  if (gi < 0) return null;
  const g = groups[gi];
  const pop = spring({ frame: frame - Math.round((words[g[0]].start - 0.08) * fps), fps, config: { damping: 14, stiffness: 280 } });
  return (
    <div style={{ position: "absolute", ...style, transform: `scale(${0.92 + 0.08 * pop})`, transformOrigin: "0% 50%" }}>
      <div style={{ position: "relative", display: "inline-flex", gap: 10, background: "#fff", color: "#1C2A5A", border: "3px solid #1C2A5A", boxShadow: "4px 4px 0 #1C2A5A", borderRadius: 16, padding: "8px 18px", fontSize: 36, fontWeight: 900, whiteSpace: "nowrap" }}>
        <div style={{ position: "absolute", left: -15, top: "50%", marginTop: -11, borderTop: "11px solid transparent", borderBottom: "11px solid transparent", borderRight: "14px solid #1C2A5A" }}>
          <div style={{ position: "absolute", left: 5, top: -7, borderTop: "7px solid transparent", borderBottom: "7px solid transparent", borderRight: "9px solid #fff" }} />
        </div>
        {g.map((i) => {
          const w = words[i];
          const spoken = t >= w.start - 0.03;
          const active = spoken && (i === g[g.length - 1] || t < words[i + 1].start - 0.03);
          return <span key={i} style={{ color: active ? "#fff" : spoken ? "#1C2A5A" : "#9AA5C2", background: active ? S.blue : "transparent", borderRadius: 8, padding: active ? "0 8px" : 0 }}>{w.text.replace(/[.,:]$/, "")}</span>;
        })}
      </div>
    </div>
  );
};

// Compact half-body avatar (the Light look's avatar), fading out at the bottom.
// `poses`: [fromFrame, pose name][] → public/avatar-poses/<name>.png (wave, point, ok, shrug, thumbs, think…).
// The pose changes with a small pop, like a cut. No poses → the default avatar.png.
export type Pose = [number, string];
export const Creator: React.FC<{ loudness: number[]; width?: number; style?: React.CSSProperties; poses?: Pose[] }> = ({ loudness, width = 250, style, poses = [] }) => {
  const frame = useCurrentFrame();
  const cur = poses.filter(([at]) => frame >= at).pop();
  const p = usePop(cur ? cur[0] : -99, 320);
  const src = cur ? `avatar-poses/${cur[1]}.png` : "avatar.png";
  const mw = (width * 500) / 2048; // pose images reach 500 px (avatar pixels) past each side; keep them inside the mask box
  return (
    <div style={{ position: "absolute", marginLeft: -mw, paddingLeft: mw, paddingRight: mw, WebkitMaskImage: "linear-gradient(#000 70%, transparent 96%)", transform: `scale(${0.96 + 0.04 * p})`, transformOrigin: "50% 100%", ...style }}>
      <Avatar loudness={loudness} width={width} src={src} />
    </div>
  );
};

// Alternative: head-and-shoulders crop of the user's own avatar in a 190 px ring.
export const Badge: React.FC<{ loudness: number[]; size?: number; style?: React.CSSProperties }> = ({ loudness, size = 190, style }) => (
  <div style={{ position: "absolute", width: size, height: size, borderRadius: 999, overflow: "hidden", background: S.blue, border: `6px solid ${S.ink}`, boxShadow: "0 12px 40px rgba(0,0,0,.6)", ...style }}>
    <div style={{ position: "absolute", left: -size * 0.3, top: -size * 0.16 }}>
      <Avatar loudness={loudness} width={size * 1.6} />
    </div>
  </div>
);

// ---------- end: big comment-keyword CTA over the recap ----------
export const KeywordCta: React.FC<{ at: number; keyword: string; sub: string }> = ({ at, keyword, sub }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 1180, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
    <Pop at={at} y={30} rot={-4}>
      <div style={{ background: S.claude, color: "#fff", borderRadius: 20, padding: "10px 32px", fontSize: 52, fontWeight: 900, whiteSpace: "nowrap", boxShadow: `0 0 50px ${S.claude}88` }}>
        Comment “{keyword}”
      </div>
    </Pop>
    <Pop at={at + 6} y={20}><div style={{ fontSize: 34, fontWeight: 800, color: "#fff" }}>{sub}</div></Pop>
  </div>
);

// Poses whose hand reaches right push the speech bubble right, so the hand is never hidden under it.
const BUBBLE_X: Record<string, number> = { point: 350 };

// ---------- shell ----------
export const StageShell: React.FC<{ reel: number | string; words: Word[]; loudness: number[]; cues?: [string, number, number][]; music?: string; children: React.ReactNode; hideCreatorFrom?: number; glow?: string; poses?: Pose[] }> = ({ reel, words, loudness, cues = [], children, hideCreatorFrom, glow, poses }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const showCreator = hideCreatorFrom === undefined || frame < hideCreatorFrom;
  return (
    <AbsoluteFill style={{ fontFamily, color: S.ink }}>
      <StageBg glow={glow} />
      {children}
      {showCreator && (
        <>
          <Creator loudness={loudness} poses={poses} style={{ left: 40, top: 1290 }} />
          <Sub words={words} style={{ left: BUBBLE_X[(poses ?? []).filter(([at]) => frame >= at).pop()?.[1] ?? ""] ?? 285, top: 1380 }} />
        </>
      )}
      <Audio src={staticFile(`reel${reel}/voice.wav`)} />
      {cues.filter(([, at]) => at >= 0 && at < durationInFrames).map(([name, at, vol], i) => (
        <Sequence key={i} from={at} durationInFrames={24}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
