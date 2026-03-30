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
 * DashboardReveal — 165 frames (5.5s)
 *
 * Camera starts 4x zoomed on "87%" — just the number, massive.
 * Pulls back revealing stat cards with count-ups, RCDO bars,
 * and a sidebar that slides in from the left with depth blur.
 * Floating callout label appears last.
 */

// --- Layout constants (content coordinates in 1920×1080 space) ---
const CARD_W = 340;
const CARD_GAP = 16;
const CARD_ROW_W = CARD_W * 4 + CARD_GAP * 3; // 1408
const CARD_LEFT = (1920 - CARD_ROW_W) / 2; // 256
const CARD_TOP = 200;
const CARD_H = 150;

function cardX(i: number) {
  return CARD_LEFT + i * (CARD_W + CARD_GAP);
}

// Camera focus on Card 1 center
const FOCUS_START_X = cardX(0) + CARD_W / 2; // 426
const FOCUS_START_Y = CARD_TOP + CARD_H / 2; // 275
const FOCUS_END_X = 960;
const FOCUS_END_Y = 480;

const STATS = [
  { label: "Completion Rate", value: 87, suffix: "%", color: "#2563EB" },
  { label: "RCDO Aligned", value: 92, suffix: "%", color: "#10B981" },
  { label: "Team Commits", value: 58, suffix: "", color: "#111827" },
  { label: "Carry Forwards", value: 3, suffix: "", color: "#EF4444" },
];

const RCDO_BARS = [
  { name: "Ship Q2 Roadmap", pct: 45, color: "#2563EB" },
  { name: "Growth Engine", pct: 28, color: "#10B981" },
  { name: "Tech Health", pct: 18, color: "#F59E0B" },
  { name: "Unaligned", pct: 9, color: "#9CA3AF" },
];

const TRENDS = ["↑ +12%", "↑ +8%", "↑ +16", "↓ −2"];

export const DashboardReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ─── Camera ───
  const rawZoom = interpolate(frame, [0, 95], [4, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const breathe =
    frame > 105 ? Math.sin((frame - 105) * 0.04) * 0.008 : 0;
  const zoom = rawZoom + breathe;

  const focusX = interpolate(frame, [0, 95], [FOCUS_START_X, FOCUS_END_X], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const focusY = interpolate(frame, [0, 95], [FOCUS_START_Y, FOCUS_END_Y], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const tx = -(focusX * zoom - 960);
  const ty = -(focusY * zoom - 540);

  // ─── Sidebar (separate layer, slides in with blur) ───
  const sidebarX = interpolate(frame, [60, 95], [-260, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const sidebarBlur = interpolate(frame, [60, 120], [5, 1.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sidebarOpacity = interpolate(frame, [60, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ─── Page header (fades in late) ───
  const headerOpacity = interpolate(frame, [70, 88], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ─── Floating callout label ───
  const calloutOpacity = interpolate(frame, [125, 140], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const calloutY = interpolate(frame, [125, 140], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F7F8FA",
        fontFamily: "Inter, system-ui, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* ═══ Content Layer (camera-controlled) ═══ */}
      <div
        style={{
          position: "absolute",
          width: 1920,
          height: 1080,
          transform: `translate(${tx}px, ${ty}px) scale(${zoom})`,
          transformOrigin: "0 0",
        }}
      >
        {/* Page header */}
        <div
          style={{
            position: "absolute",
            left: CARD_LEFT,
            top: 100,
            opacity: headerOpacity,
          }}
        >
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 1.5,
              color: "#2563EB",
              fontFamily: "monospace",
              marginBottom: 6,
            }}
          >
            TEAM DASHBOARD
          </div>
          <div
            style={{ fontSize: 32, fontWeight: 700, color: "#111827" }}
          >
            Real-time performance metrics
          </div>
        </div>

        {/* Stat cards row */}
        {STATS.map((stat, i) => {
          // Card 1 always visible; others fade in as camera reveals them
          const cardOpacity =
            i === 0
              ? 1
              : interpolate(
                  frame,
                  [20 + i * 12, 32 + i * 12],
                  [0, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                );
          const cardSlide =
            i === 0
              ? 0
              : interpolate(
                  frame,
                  [20 + i * 12, 32 + i * 12],
                  [30, 0],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.out(Easing.cubic),
                  }
                );

          // Count-up — card 1 counts immediately; others after entrance
          const countStart = i === 0 ? 5 : 25 + i * 10;
          const countEnd = countStart + 25;
          const count = Math.round(
            interpolate(frame, [countStart, countEnd], [0, stat.value], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            })
          );

          // Trend indicator
          const trendOpacity = interpolate(
            frame,
            [countEnd + 8, countEnd + 16],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );

          return (
            <div
              key={stat.label}
              style={{
                position: "absolute",
                left: cardX(i),
                top: CARD_TOP,
                width: CARD_W,
                backgroundColor: "white",
                borderRadius: 14,
                border: "1px solid #E5E7EB",
                padding: "24px 22px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                opacity: cardOpacity,
                transform: `translateY(${cardSlide}px)`,
              }}
            >
              <div
                style={{
                  fontSize: 52,
                  fontWeight: 800,
                  color: stat.color,
                  lineHeight: 1,
                }}
              >
                {count}
                {stat.suffix}
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: "#6B7280",
                  marginTop: 8,
                }}
              >
                {stat.label}
              </div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color:
                    stat.label === "Carry Forwards"
                      ? "#10B981"
                      : "#10B981",
                  marginTop: 6,
                  opacity: trendOpacity,
                }}
              >
                {TRENDS[i]} vs last week
              </div>
            </div>
          );
        })}

        {/* RCDO Distribution card */}
        <div
          style={{
            position: "absolute",
            left: CARD_LEFT,
            top: CARD_TOP + CARD_H + 40,
            width: CARD_ROW_W,
            backgroundColor: "white",
            borderRadius: 14,
            border: "1px solid #E5E7EB",
            padding: "24px 28px",
            opacity: interpolate(frame, [80, 98], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translateY(${interpolate(frame, [80, 98], [24, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })}px)`,
          }}
        >
          <div
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: "#111827",
              marginBottom: 16,
            }}
          >
            RCDO Distribution
          </div>

          {/* Stacked bar */}
          <div
            style={{
              display: "flex",
              height: 20,
              borderRadius: 10,
              overflow: "hidden",
              marginBottom: 20,
              backgroundColor: "#F7F8FA",
            }}
          >
            {RCDO_BARS.map((bar, i) => {
              const barW = interpolate(
                frame,
                [90 + i * 5, 110 + i * 5],
                [0, bar.pct],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.out(Easing.cubic),
                }
              );
              return (
                <div
                  key={bar.name}
                  style={{
                    width: `${barW}%`,
                    backgroundColor: bar.color,
                  }}
                />
              );
            })}
          </div>

          {/* Legend */}
          <div style={{ display: "flex", gap: 24 }}>
            {RCDO_BARS.map((bar, i) => {
              const appear = interpolate(
                frame,
                [100 + i * 5, 112 + i * 5],
                [0, 1],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }
              );
              return (
                <div
                  key={bar.name}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    opacity: appear,
                  }}
                >
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: bar.color,
                    }}
                  />
                  <span style={{ fontSize: 13, color: "#6B7280" }}>
                    {bar.name}
                  </span>
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#111827",
                    }}
                  >
                    {bar.pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ═══ Sidebar Layer (parallax, blurred depth) ═══ */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 240,
          height: 1080,
          backgroundColor: "#1A1A2E",
          transform: `translateX(${sidebarX}px)`,
          opacity: sidebarOpacity,
          filter: `blur(${sidebarBlur}px)`,
          zIndex: 5,
        }}
      >
        {/* Logo */}
        <div
          style={{
            padding: "24px 20px",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              backgroundColor: "#2563EB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              color: "white",
            }}
          >
            ◎
          </div>
          <span
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: "white",
            }}
          >
            WeeklyPlan
          </span>
        </div>

        {/* Nav items (simplified for depth effect) */}
        <div style={{ padding: "16px 12px" }}>
          <div
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: 1,
              color: "#6B7280",
              padding: "0 8px",
              marginBottom: 8,
            }}
          >
            PLANNING
          </div>
          {["My Commits", "Plan Overview", "Reconciliation", "Week History", "My Analytics"].map(
            (item, i) => (
              <div
                key={item}
                style={{
                  padding: "8px 10px",
                  borderRadius: 6,
                  fontSize: 13,
                  color: i === 0 ? "white" : "#9CA3AF",
                  backgroundColor:
                    i === 0 ? "rgba(255,255,255,0.06)" : "transparent",
                  marginBottom: 2,
                }}
              >
                {item}
              </div>
            )
          )}

          <div
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: 1,
              color: "#6B7280",
              padding: "0 8px",
              marginTop: 20,
              marginBottom: 8,
            }}
          >
            MANAGEMENT
          </div>
          {["Team Dashboard", "Weekly Report"].map((item) => (
            <div
              key={item}
              style={{
                padding: "8px 10px",
                borderRadius: 6,
                fontSize: 13,
                color: "#9CA3AF",
                marginBottom: 2,
              }}
            >
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* ═══ Floating Callout (top layer) ═══ */}
      <div
        style={{
          position: "absolute",
          right: 120,
          bottom: 140,
          opacity: calloutOpacity,
          transform: `translateY(${calloutY}px)`,
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 18px",
            borderRadius: 10,
            backgroundColor: "white",
            border: "1px solid rgba(37,99,235,0.2)",
            boxShadow:
              "0 4px 24px rgba(37,99,235,0.08), 0 1px 3px rgba(0,0,0,0.04)",
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: "#10B981",
            }}
          />
          <span
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "#111827",
            }}
          >
            92% aligned to strategy
          </span>
          <span style={{ fontSize: 14, color: "#2563EB" }}>→</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
