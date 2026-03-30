import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  spring,
} from "remotion";

/**
 * Closing — 120 frames (4s)
 *
 * Floating UI fragments (miniature stat card, health ring, recon card)
 * drift inward and dissolve. Logo builds from their convergence point.
 * Tagline types in. CTA springs in. Subtle grid + glow.
 */

// UI fragment positions: start scattered, converge to center (960, 460)
const FRAGMENTS = [
  {
    // Mini stat card
    startX: 200,
    startY: 180,
    w: 120,
    h: 70,
    color: "#2563EB",
    render: () => (
      <div
        style={{
          width: 120,
          height: 70,
          borderRadius: 8,
          backgroundColor: "white",
          border: "1px solid #E5E7EB",
          padding: "10px 12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        }}
      >
        <div
          style={{
            fontSize: 24,
            fontWeight: 800,
            color: "#2563EB",
            lineHeight: 1,
          }}
        >
          87%
        </div>
        <div style={{ fontSize: 8, color: "#6B7280", marginTop: 4 }}>
          Completion
        </div>
      </div>
    ),
  },
  {
    // Mini health ring
    startX: 1650,
    startY: 220,
    w: 80,
    h: 80,
    color: "#10B981",
    render: () => (
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle
          cx="40"
          cy="40"
          r="32"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="6"
        />
        <circle
          cx="40"
          cy="40"
          r="32"
          fill="none"
          stroke="#10B981"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 32}
          strokeDashoffset={2 * Math.PI * 32 * 0.08}
          transform="rotate(-90 40 40)"
        />
        <text
          x="40"
          y="44"
          textAnchor="middle"
          fill="white"
          fontSize="18"
          fontWeight="800"
          fontFamily="Inter, system-ui, sans-serif"
        >
          A
        </text>
      </svg>
    ),
  },
  {
    // Mini reconciliation card
    startX: 300,
    startY: 750,
    w: 110,
    h: 50,
    color: "#8B5CF6",
    render: () => (
      <div
        style={{
          width: 110,
          height: 50,
          borderRadius: 6,
          backgroundColor: "white",
          border: "1px solid rgba(139,92,246,0.3)",
          padding: "8px 10px",
          display: "flex",
          alignItems: "center",
          gap: 8,
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        }}
      >
        <div
          style={{
            width: 16,
            height: 16,
            borderRadius: 4,
            backgroundColor: "#ECFDF5",
            border: "1.5px solid #10B981",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 8,
            color: "#10B981",
            fontWeight: 700,
          }}
        >
          ✓
        </div>
        <div>
          <div
            style={{
              fontSize: 8,
              fontWeight: 600,
              color: "#111827",
            }}
          >
            Q2 Roadmap
          </div>
          <div style={{ fontSize: 7, color: "#10B981" }}>Done</div>
        </div>
      </div>
    ),
  },
  {
    // Mini RCDO bar
    startX: 1500,
    startY: 700,
    w: 130,
    h: 40,
    color: "#F59E0B",
    render: () => (
      <div
        style={{
          width: 130,
          height: 40,
          borderRadius: 6,
          backgroundColor: "white",
          border: "1px solid #E5E7EB",
          padding: "8px 10px",
          display: "flex",
          flexDirection: "column",
          gap: 4,
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        }}
      >
        <div style={{ fontSize: 8, color: "#6B7280" }}>RCDO Aligned</div>
        <div
          style={{
            display: "flex",
            height: 6,
            borderRadius: 3,
            overflow: "hidden",
            backgroundColor: "#F3F4F6",
          }}
        >
          <div
            style={{
              width: "45%",
              backgroundColor: "#2563EB",
            }}
          />
          <div
            style={{
              width: "28%",
              backgroundColor: "#10B981",
            }}
          />
          <div
            style={{
              width: "18%",
              backgroundColor: "#F59E0B",
            }}
          />
        </div>
      </div>
    ),
  },
  {
    // Mini AI insight
    startX: 960,
    startY: 850,
    w: 140,
    h: 36,
    color: "#2563EB",
    render: () => (
      <div
        style={{
          width: 140,
          height: 36,
          borderRadius: 6,
          backgroundColor: "rgba(37,99,235,0.05)",
          border: "1px solid rgba(37,99,235,0.15)",
          padding: "8px 10px",
          display: "flex",
          alignItems: "center",
          gap: 6,
          boxShadow: "0 2px 8px rgba(37,99,235,0.06)",
        }}
      >
        <span style={{ fontSize: 10, color: "#2563EB" }}>✦</span>
        <span style={{ fontSize: 8, color: "rgba(255,255,255,0.5)" }}>
          AI Summary Ready
        </span>
      </div>
    ),
  },
];

const CENTER_X = 960;
const CENTER_Y = 440;

export const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ─── Logo ───
  const logoSpring = spring({
    frame: frame - 18,
    fps,
    config: { damping: 200 },
  });
  const logoOpacity = interpolate(frame, [18, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const iconScale = interpolate(frame, [18, 28], [4, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });

  // Logo text
  const textX = interpolate(frame, [26, 40], [50, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const textOpacity = interpolate(frame, [26, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Tagline
  const tagOpacity = interpolate(frame, [45, 55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tagY = interpolate(frame, [45, 55], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // CTA
  const ctaSpring = spring({
    frame: frame - 60,
    fps,
    config: { damping: 200 },
  });

  // Glow pulse
  const glowOpacity =
    frame >= 30
      ? interpolate(
          Math.sin((frame - 30) * 0.08),
          [-1, 1],
          [0.6, 1]
        )
      : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0D0D1A",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      {/* Subtle grid */}
      <svg
        style={{ position: "absolute", inset: 0, opacity: 0.015 }}
        width="100%"
        height="100%"
      >
        <defs>
          <pattern
            id="closingGrid"
            width="60"
            height="60"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke="white"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#closingGrid)" />
      </svg>

      {/* Glow orb */}
      <div
        style={{
          position: "absolute",
          left: CENTER_X - 250,
          top: CENTER_Y - 250,
          width: 500,
          height: 500,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%)",
          opacity: glowOpacity,
        }}
      />

      {/* ═══ Floating UI fragments ═══ */}
      {FRAGMENTS.map((frag, i) => {
        // Drift inward toward center and fade
        const progress = interpolate(frame, [0, 25], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        });
        const fragX = interpolate(
          progress,
          [0, 1],
          [frag.startX, CENTER_X - frag.w / 2]
        );
        const fragY = interpolate(
          progress,
          [0, 1],
          [frag.startY, CENTER_Y - frag.h / 2]
        );
        const fragOpacity = interpolate(
          frame,
          [0, 4, 15, 25],
          [0, 0.5, 0.5, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        const fragScale = interpolate(
          frame,
          [0, 25],
          [0.9, 0.4],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        // Each fragment has a slightly different speed
        const offset = i * 0.08;
        const adjustedX = interpolate(
          progress + offset,
          [0, 1 + offset],
          [frag.startX, CENTER_X]
        );

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: fragX + (adjustedX - fragX) * 0.3,
              top: fragY,
              opacity: fragOpacity,
              transform: `scale(${fragScale})`,
              filter: `blur(${interpolate(frame, [0, 15, 25], [0, 0, 3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
              zIndex: 1,
            }}
          >
            {frag.render()}
          </div>
        );
      })}

      {/* ═══ Logo ═══ */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginBottom: 20,
            opacity: logoOpacity,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              backgroundColor: "#2563EB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              color: "white",
              transform: `scale(${iconScale})`,
              boxShadow: "0 0 80px rgba(37,99,235,0.35)",
            }}
          >
            ◎
          </div>
          <span
            style={{
              fontSize: 52,
              fontWeight: 700,
              color: "white",
              letterSpacing: -1,
              opacity: textOpacity,
              transform: `translateX(${textX}px)`,
            }}
          >
            WeeklyPlan
          </span>
        </div>

        <p
          style={{
            fontSize: 20,
            color: "rgba(255,255,255,0.4)",
            marginBottom: 36,
            opacity: tagOpacity,
            transform: `translateY(${tagY}px)`,
          }}
        >
          Align your team's work to what actually matters
        </p>

        {/* CTA */}
        <div
          style={{
            opacity: ctaSpring,
            transform: `scale(${0.8 + ctaSpring * 0.2})`,
            padding: "14px 36px",
            borderRadius: 12,
            backgroundColor: "#2563EB",
            fontSize: 16,
            fontWeight: 600,
            color: "white",
            boxShadow: "0 0 40px rgba(37,99,235,0.3)",
          }}
        >
          Try the live demo →
        </div>
      </div>
    </AbsoluteFill>
  );
};
