import React from "react";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { ColdOpen } from "./scenes/ColdOpen";
import { DashboardReveal } from "./scenes/DashboardReveal";
import { AiPower } from "./scenes/AiPower";
import { ReconcileFlow } from "./scenes/ReconcileFlow";
import { Closing } from "./scenes/Closing";

const T = 12; // transition frames (~0.4s) — snappy, professional

export const WeeklyPlanDemo: React.FC = () => {
  return (
    <TransitionSeries>
      {/* Hook: "What if..." → logo slam */}
      <TransitionSeries.Sequence durationInFrames={75}>
        <ColdOpen />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: T })}
      />

      {/* Proof: camera zooms out from 87% to full dashboard */}
      <TransitionSeries.Sequence durationInFrames={165}>
        <DashboardReveal />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: T })}
      />

      {/* Magic: AI health score + streaming executive summary */}
      <TransitionSeries.Sequence durationInFrames={150}>
        <AiPower />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: T })}
      />

      {/* Accountability: cursor clicks through reconciliation */}
      <TransitionSeries.Sequence durationInFrames={105}>
        <ReconcileFlow />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: T })}
      />

      {/* Brand: logo convergence + CTA */}
      <TransitionSeries.Sequence durationInFrames={120}>
        <Closing />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
