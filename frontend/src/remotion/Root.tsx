import React from "react";
import { Composition } from "remotion";
import { WeeklyPlanDemo } from "./WeeklyPlanDemo";

// Scene durations: 75 + 165 + 150 + 105 + 120 = 615
// Transitions:     4 × 12 = 48
// Net:             615 - 48 = 567 frames ≈ 18.9s
const DURATION = 567;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="WeeklyPlanDemo"
        component={WeeklyPlanDemo}
        durationInFrames={DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
