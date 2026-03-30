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
 * ReconcileFlow — 105 frames (3.5s)
 *
 * Commit cards enter staggered from right. An animated cursor
 * visits each card and clicks the status badge. Each click triggers
 * a color flash. Progress bar fills at the end.
 */

// ─── Layout ───
const CARD_W = 680;
const CARD_H = 66;
const CARD_GAP = 12;
const CARD_LEFT = (1920 - CARD_W) / 2;
const CARDS_TOP = 300;
const STATUS_X = CARD_LEFT + CARD_W - 70; // badge center x

function cardY(i: number) {
  return CARDS_TOP + i * (CARD_H + CARD_GAP);
}
function cardCenterY(i: number) {
  return cardY(i) + CARD_H / 2;
}

const COMMITS = [
  { title: "Finalize Q2 roadmap", status: "Done", color: "#10B981", bg: "#ECFDF5", icon: "✓" },
  { title: "Sprint review prep", status: "Done", color: "#10B981", bg: "#ECFDF5", icon: "✓" },
  { title: "Launch A/B test pipeline", status: "Partial", color: "#8B5CF6", bg: "#F5F3FF", icon: "◐" },
  { title: "Auth token migration", status: "Carry Fwd", color: "#EF4444", bg: "#FEF2F2", icon: "→" },
];

// Cursor path: enter from top-right, visit each card's status area, drift away
const CURSOR_POSITIONS = [
  { x: 1400, y: 200, frame: 18 },
  { x: STATUS_X, y: cardCenterY(0), frame: 28 },
  { x: STATUS_X, y: cardCenterY(1), frame: 38 },
  { x: STATUS_X, y: cardCenterY(2), frame: 48 },
  { x: STATUS_X, y: cardCenterY(3), frame: 58 },
  { x: 1350, y: 620, frame: 72 },
];
const CLICK_FRAMES = [30, 40, 50, 60];

export const ReconcileFlow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ─── Header ───
  const headerOpacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerY = interpolate(frame, [0, 10], [12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // ─── Progress bar ───
  const progressOpacity = interpolate(frame, [62, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const progressPct = interpolate(frame, [68, 88], [0, 75], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // ─── Cursor position ───
  let cursorX = CURSOR_POSITIONS[0].x;
  let cursorY = CURSOR_POSITIONS[0].y;
  for (let i = 0; i < CURSOR_POSITIONS.length - 1; i++) {
    const from = CURSOR_POSITIONS[i];
    const to = CURSOR_POSITIONS[i + 1];
    if (frame >= from.frame && frame <= to.frame) {
      cursorX = interpolate(
        frame,
        [from.frame, to.frame],
        [from.x, to.x],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      cursorY = interpolate(
        frame,
        [from.frame, to.frame],
        [from.y, to.y],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      break;
    } else if (frame > to.frame) {
      cursorX = to.x;
      cursorY = to.y;
    }
  }
  const cursorVisible = frame >= 18 && frame <= 75;

  // Click scale animation
  let cursorScale = 1;
  for (const cf of CLICK_FRAMES) {
    if (frame >= cf && frame <= cf + 4) {
      cursorScale = interpolate(
        frame,
        [cf, cf + 2, cf + 4],
        [1, 0.75, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
    }
  }

  // ─── Floating label ───
  const labelOpacity = interpolate(frame, [80, 92], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F7F8FA",
        fontFamily: "Inter, system-ui, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Subtle radial vignette for focus */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 80% 70% at 50% 45%, transparent 50%, rgba(0,0,0,0.03) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* ═══ Header ═══ */}
      <div
        style={{
          position: "absolute",
          left: CARD_LEFT,
          top: 210,
          opacity: headerOpacity,
          transform: `translateY(${headerY}px)`,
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
          WEEKLY RECONCILIATION
        </div>
        <div style={{ fontSize: 32, fontWeight: 700, color: "#111827" }}>
          Close the loop, every week
        </div>
      </div>

      {/* ═══ Commit cards ═══ */}
      {COMMITS.map((commit, i) => {
        // Card entrance: spring from right
        const cardSpring = spring({
          frame: frame - (8 + i * 5),
          fps,
          config: { damping: 200 },
        });

        // Status badge appears on click
        const clickFrame = CLICK_FRAMES[i];
        const isClicked = frame >= clickFrame;
        const badgeSpring = spring({
          frame: frame - clickFrame,
          fps,
          config: { damping: 14, stiffness: 120 },
        });

        // Flash effect on click (brief border glow)
        const flashOpacity =
          frame >= clickFrame && frame <= clickFrame + 6
            ? interpolate(
                frame,
                [clickFrame, clickFrame + 3, clickFrame + 6],
                [0, 0.6, 0],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }
              )
            : 0;

        return (
          <div
            key={commit.title}
            style={{
              position: "absolute",
              left: CARD_LEFT,
              top: cardY(i),
              width: CARD_W,
              height: CARD_H,
              backgroundColor: "white",
              borderRadius: 12,
              border: `1px solid ${isClicked ? commit.color + "40" : "#E5E7EB"}`,
              padding: "0 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              boxShadow: `0 1px 3px rgba(0,0,0,0.04), 0 0 0 ${flashOpacity > 0 ? 3 : 0}px ${commit.color}${Math.round(flashOpacity * 60).toString(16).padStart(2, "0")}`,
              opacity: cardSpring,
              transform: `translateX(${(1 - cardSpring) * 80}px)`,
            }}
          >
            {/* Left: icon + title */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  border: `2px solid ${isClicked ? commit.color : "#E5E7EB"}`,
                  backgroundColor: isClicked ? commit.bg : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  color: commit.color,
                  fontWeight: 700,
                  transform: `scale(${isClicked ? badgeSpring : 0.8})`,
                }}
              >
                {isClicked ? commit.icon : ""}
              </div>
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 500,
                  color: "#111827",
                }}
              >
                {commit.title}
              </span>
            </div>

            {/* Right: status badge */}
            {isClicked && (
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: commit.color,
                  padding: "4px 14px",
                  borderRadius: 6,
                  backgroundColor: commit.bg,
                  opacity: badgeSpring,
                  transform: `scale(${0.6 + badgeSpring * 0.4})`,
                }}
              >
                {commit.status}
              </span>
            )}
          </div>
        );
      })}

      {/* ═══ Progress bar ═══ */}
      <div
        style={{
          position: "absolute",
          left: CARD_LEFT,
          top: cardY(3) + CARD_H + 28,
          width: CARD_W,
          opacity: progressOpacity,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <span
            style={{ fontSize: 13, fontWeight: 600, color: "#6B7280" }}
          >
            Week Completion
          </span>
          <span
            style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}
          >
            {Math.round(progressPct)}%
          </span>
        </div>
        <div
          style={{
            height: 8,
            borderRadius: 4,
            backgroundColor: "#E5E7EB",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progressPct}%`,
              borderRadius: 4,
              backgroundColor: "#2563EB",
            }}
          />
        </div>
      </div>

      {/* ═══ Animated cursor ═══ */}
      {cursorVisible && (
        <div
          style={{
            position: "absolute",
            left: cursorX,
            top: cursorY,
            transform: `scale(${cursorScale})`,
            zIndex: 100,
            pointerEvents: "none",
            opacity: interpolate(
              frame,
              [18, 22, 70, 75],
              [0, 1, 1, 0],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }
            ),
          }}
        >
          <svg width="24" height="28" viewBox="0 0 24 28" fill="none">
            <path
              d="M5 2L20 14L13 15.5L10 23L5 2Z"
              fill="white"
              stroke="rgba(0,0,0,0.2)"
              strokeWidth="1.5"
            />
          </svg>
          {/* Click ripple */}
          {CLICK_FRAMES.map((cf) => {
            if (frame < cf || frame > cf + 8) return null;
            const ripple = interpolate(
              frame,
              [cf, cf + 8],
              [0, 1],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }
            );
            return (
              <div
                key={cf}
                style={{
                  position: "absolute",
                  top: -6,
                  left: -6,
                  width: 36 + ripple * 20,
                  height: 36 + ripple * 20,
                  borderRadius: "50%",
                  border: "2px solid rgba(37,99,235,0.4)",
                  opacity: 1 - ripple,
                }}
              />
            );
          })}
        </div>
      )}

      {/* ═══ Floating label ═══ */}
      <div
        style={{
          position: "absolute",
          left: CARD_LEFT,
          bottom: 100,
          opacity: labelOpacity,
        }}
      >
        <span
          style={{
            fontSize: 16,
            fontWeight: 600,
            color: "#6B7280",
            fontStyle: "italic",
          }}
        >
          End-of-week accountability in seconds
        </span>
      </div>
    </AbsoluteFill>
  );
};
