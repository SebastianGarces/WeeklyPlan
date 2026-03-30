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
 * ColdOpen — 75 frames (2.5s)
 *
 * Dark void. Words pop in with spring physics.
 * "aligned" and "strategy?" get highlight wipes.
 * Text compresses, logo resolves from behind with glow.
 */

const WORDS = [
  "What",
  "if",
  "your",
  "team's",
  "work",
  "actually",
  "aligned",
  "to",
  "strategy?",
];
const HIGHLIGHTS = new Set(["aligned", "strategy?"]);

export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // --- Phase 1: Words appear (frames 3–30) ---
  // --- Phase 2: Highlight wipes (frames 28–36) ---
  // --- Phase 3: Text compresses, logo appears (frames 38–52) ---
  // --- Phase 4: Logo holds with glow (frames 52–75) ---

  // Text group transforms (compress + fade out)
  const textScale = interpolate(frame, [38, 50], [1, 0.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const textOpacity = interpolate(frame, [40, 50], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textY = interpolate(frame, [38, 50], [0, -60], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Logo entrance
  const logoProgress = spring({
    frame: frame - 44,
    fps,
    config: { damping: 200 },
  });
  const logoScale = interpolate(logoProgress, [0, 1], [0.7, 1]);
  const logoOpacity = interpolate(frame, [44, 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Logo glow pulse (after settle)
  const glowOpacity =
    frame >= 52
      ? interpolate(
          Math.sin((frame - 52) * 0.12),
          [-1, 1],
          [0.5, 1]
        )
      : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0D0D1A",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      {/* Question text */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: textOpacity,
          transform: `scale(${textScale}) translateY(${textY}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "0 16px",
            maxWidth: 1000,
            padding: "0 40px",
          }}
        >
          {WORDS.map((word, i) => {
            const wordStart = 3 + i * 3;
            const wordSpring = spring({
              frame: frame - wordStart,
              fps,
              config: { damping: 200 },
            });
            const isHL = HIGHLIGHTS.has(word);

            // Highlight wipe — starts after all words are in
            const hlProgress = isHL
              ? spring({
                  frame: frame - 28,
                  fps,
                  config: { damping: 200 },
                  durationInFrames: 10,
                })
              : 0;

            return (
              <span
                key={i}
                style={{
                  fontSize: 68,
                  fontWeight: 700,
                  color: isHL ? "#2563EB" : "white",
                  opacity: wordSpring,
                  transform: `translateY(${(1 - wordSpring) * 20}px)`,
                  display: "inline-block",
                  position: "relative",
                }}
              >
                {/* Highlight wipe behind text */}
                {isHL && hlProgress > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      left: -4,
                      right: -4,
                      top: "50%",
                      height: "1.1em",
                      transform: `translateY(-50%) scaleX(${hlProgress})`,
                      transformOrigin: "left center",
                      backgroundColor: "rgba(37,99,235,0.12)",
                      borderRadius: "0.18em",
                      zIndex: 0,
                    }}
                  />
                )}
                <span style={{ position: "relative", zIndex: 1 }}>
                  {word}
                </span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Logo */}
      {frame >= 44 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: logoOpacity,
            transform: `scale(${logoScale})`,
          }}
        >
          {/* Glow orb */}
          <div
            style={{
              position: "absolute",
              width: 420,
              height: 420,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(37,99,235,0.2) 0%, transparent 70%)",
              opacity: glowOpacity,
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              position: "relative",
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
                boxShadow: "0 0 80px rgba(37,99,235,0.4)",
              }}
            >
              ◎
            </div>
            <span
              style={{
                fontSize: 56,
                fontWeight: 700,
                color: "white",
                letterSpacing: -1,
              }}
            >
              WeeklyPlan
            </span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
