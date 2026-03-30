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
 * AiPower — 150 frames (5s)
 *
 * Health score ring fills center-stage. Grade "A" bounces in.
 * Camera pulls back. Insight cards slide from left, staggered.
 * Executive summary types in with blinking cursor. Ambient glow.
 */

const CIRCUMFERENCE = 2 * Math.PI * 80;

const INSIGHTS = [
  { msg: "Completion rate up 12% this week", icon: "↑", color: "#2563EB" },
  { msg: "3 members hit 100% completion", icon: "★", color: "#10B981" },
  { msg: "Strategic alignment reached 92%", icon: "◎", color: "#8B5CF6" },
  { msg: "2 carry-forwards need attention", icon: "⚠", color: "#F59E0B" },
];

const SUMMARY =
  "Exceptional week — 87% completion rate, up from 75%. Strategic alignment at 92% driven by Q2 roadmap focus. Two carry-forwards flagged for re-scoping.";

const CURSOR_BLINK = 16;

export const AiPower: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ─── Camera: starts slightly zoomed, settles to 1x ───
  const cameraZoom = interpolate(frame, [0, 60], [1.25, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // Slow diagonal drift after settle
  const driftX = frame > 60 ? Math.sin((frame - 60) * 0.025) * 8 : 0;
  const driftY = frame > 60 ? Math.cos((frame - 60) * 0.018) * 5 : 0;

  // ─── Health ring ───
  const ringOpacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const healthScore = Math.round(
    interpolate(frame, [8, 48], [0, 92], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    })
  );
  const circleProgress = interpolate(frame, [8, 48], [0, 0.92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Grade letter
  const gradeSpring = spring({
    frame: frame - 42,
    fps,
    config: { damping: 8, stiffness: 100 },
  });
  const gradeOpacity = interpolate(frame, [42, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ─── Executive summary panel ───
  const panelOpacity = interpolate(frame, [78, 92], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panelY = interpolate(frame, [78, 92], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Typewriter
  const typedChars = Math.min(
    Math.floor(
      interpolate(frame, [95, 140], [0, SUMMARY.length], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    ),
    SUMMARY.length
  );
  const cursorOpacity =
    frame >= 95
      ? interpolate(
          frame % CURSOR_BLINK,
          [0, CURSOR_BLINK / 2, CURSOR_BLINK],
          [1, 0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  // Model badges
  const badgesOpacity = interpolate(frame, [135, 145], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Section label
  const labelOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#1A1A2E",
        fontFamily: "Inter, system-ui, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Ambient glow orbs */}
      <div
        style={{
          position: "absolute",
          top: "20%",
          left: "15%",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "10%",
          right: "20%",
          width: 400,
          height: 400,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(37,99,235,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* ═══ Main content (camera-controlled) ═══ */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${cameraZoom}) translate(${driftX}px, ${driftY}px)`,
          transformOrigin: "center center",
          display: "flex",
          padding: "50px 70px",
          gap: 50,
        }}
      >
        {/* Left column: ring + insights */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Section label */}
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 1.5,
              color: "#2563EB",
              fontFamily: "monospace",
              marginBottom: 20,
              opacity: labelOpacity,
            }}
          >
            AI-POWERED INSIGHTS
          </span>

          {/* Health Score ring + grade */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 28,
              marginBottom: 32,
              opacity: ringOpacity,
            }}
          >
            <svg width="180" height="180" viewBox="0 0 180 180">
              {/* Track */}
              <circle
                cx="90"
                cy="90"
                r="80"
                fill="none"
                stroke="rgba(255,255,255,0.04)"
                strokeWidth="12"
              />
              {/* Progress arc */}
              <circle
                cx="90"
                cy="90"
                r="80"
                fill="none"
                stroke="#10B981"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={
                  CIRCUMFERENCE * (1 - circleProgress)
                }
                transform="rotate(-90 90 90)"
                style={{
                  filter:
                    "drop-shadow(0 0 12px rgba(16,185,129,0.4))",
                }}
              />
              {/* Score */}
              <text
                x="90"
                y="82"
                textAnchor="middle"
                fill="white"
                fontSize="42"
                fontWeight="800"
                fontFamily="Inter, system-ui, sans-serif"
              >
                {healthScore}
              </text>
              <text
                x="90"
                y="108"
                textAnchor="middle"
                fill="rgba(255,255,255,0.35)"
                fontSize="12"
                fontWeight="500"
                fontFamily="Inter, system-ui, sans-serif"
              >
                Plan Health
              </text>
            </svg>

            {/* Grade letter */}
            <div>
              <div
                style={{
                  fontSize: 72,
                  fontWeight: 800,
                  color: "#10B981",
                  lineHeight: 1,
                  opacity: gradeOpacity,
                  transform: `scale(${gradeSpring})`,
                  textShadow: "0 0 30px rgba(16,185,129,0.3)",
                }}
              >
                A
              </div>
              <div
                style={{
                  fontSize: 14,
                  color: "rgba(255,255,255,0.35)",
                  marginTop: 4,
                  opacity: gradeOpacity,
                }}
              >
                Grade
              </div>
            </div>
          </div>

          {/* Insight cards */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {INSIGHTS.map((ins, i) => {
              const cardSpring = spring({
                frame: frame - (55 + i * 7),
                fps,
                config: { damping: 200 },
              });
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "14px 18px",
                    borderRadius: 12,
                    backgroundColor: "rgba(255,255,255,0.02)",
                    border: `1px solid ${ins.color}25`,
                    opacity: cardSpring,
                    transform: `translateX(${(1 - cardSpring) * 50}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: `${ins.color}12`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 16,
                      color: ins.color,
                      flexShrink: 0,
                    }}
                  >
                    {ins.icon}
                  </div>
                  <span
                    style={{
                      fontSize: 14,
                      color: "rgba(255,255,255,0.65)",
                      fontWeight: 500,
                    }}
                  >
                    {ins.msg}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Executive Summary */}
        <div
          style={{
            flex: 0.85,
            display: "flex",
            flexDirection: "column",
            opacity: panelOpacity,
            transform: `translateY(${panelY}px)`,
          }}
        >
          <div
            style={{
              flex: 1,
              borderRadius: 16,
              border: "1px solid rgba(37,99,235,0.12)",
              backgroundColor: "rgba(37,99,235,0.03)",
              padding: 28,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 24,
              }}
            >
              <span style={{ fontSize: 18, color: "#2563EB" }}>✦</span>
              <span
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: "#2563EB",
                }}
              >
                Executive Summary
              </span>
            </div>

            {/* Typewriter text */}
            <div
              style={{
                fontSize: 16,
                color: "rgba(255,255,255,0.5)",
                lineHeight: 2,
                flex: 1,
              }}
            >
              <span>{SUMMARY.slice(0, typedChars)}</span>
              {typedChars > 0 && typedChars < SUMMARY.length && (
                <span style={{ opacity: cursorOpacity }}>▌</span>
              )}
            </div>

            {/* Model badges */}
            <div
              style={{
                marginTop: 16,
                display: "flex",
                gap: 8,
                opacity: badgesOpacity,
              }}
            >
              {["claude-sonnet", "cached"].map((t) => (
                <span
                  key={t}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 4,
                    border: "1px solid rgba(255,255,255,0.06)",
                    backgroundColor: "rgba(255,255,255,0.02)",
                    fontSize: 10,
                    color: "rgba(255,255,255,0.25)",
                    fontFamily: "monospace",
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
