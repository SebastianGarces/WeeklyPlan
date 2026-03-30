import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface CursorPosition {
  x: number;
  y: number;
  frame: number;
}

interface AnimatedCursorProps {
  positions: CursorPosition[];
  clickFrames?: number[];
}

export const AnimatedCursor: React.FC<AnimatedCursorProps> = ({
  positions,
  clickFrames = [],
}) => {
  const frame = useCurrentFrame();

  if (positions.length === 0) return null;

  // Find current segment
  let x = positions[0].x;
  let y = positions[0].y;

  for (let i = 0; i < positions.length - 1; i++) {
    const from = positions[i];
    const to = positions[i + 1];
    if (frame >= from.frame && frame <= to.frame) {
      x = interpolate(frame, [from.frame, to.frame], [from.x, to.x], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      y = interpolate(frame, [from.frame, to.frame], [from.y, to.y], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      break;
    } else if (frame > to.frame) {
      x = to.x;
      y = to.y;
    }
  }

  // Animate scale with interpolation instead of CSS transition (forbidden in Remotion)
  const clickScale = clickFrames.reduce((acc, cf) => {
    if (frame >= cf && frame <= cf + 6) {
      return interpolate(frame, [cf, cf + 3, cf + 6], [1, 0.8, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    return acc;
  }, 1);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${clickScale})`,
        zIndex: 1000,
        pointerEvents: "none",
      }}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M5 3L19 12L12 13L9 20L5 3Z"
          fill="white"
          stroke="rgba(0,0,0,0.3)"
          strokeWidth="1"
        />
      </svg>
      {clickFrames.map((cf) => {
        if (frame < cf || frame > cf + 6) return null;
        const ringProgress = interpolate(frame, [cf, cf + 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={cf}
            style={{
              position: "absolute",
              top: -8 - ringProgress * 8,
              left: -8 - ringProgress * 8,
              width: 40 + ringProgress * 16,
              height: 40 + ringProgress * 16,
              borderRadius: "50%",
              border: "2px solid rgba(37, 99, 235, 0.5)",
              opacity: 1 - ringProgress,
            }}
          />
        );
      })}
    </div>
  );
};
