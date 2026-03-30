"use client";

import { motion } from "motion/react";

export function DemoSection() {
  return (
    <section id="demo" className="relative bg-bg-sidebar py-24">
      {/* Subtle gradient top */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-bg-sidebar via-bg-sidebar to-transparent" />

      <div className="mx-auto max-w-5xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-4 text-center"
        >
          <span className="mb-3 inline-block font-mono text-[11px] tracking-wider text-accent-primary">
            PRODUCT DEMO
          </span>
          <h2 className="text-3xl font-bold text-white">See it in action</h2>
          <p className="mt-3 text-[15px] text-white/40">
            From metrics to AI insights — the complete workflow.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative mt-10"
        >
          {/* Browser chrome */}
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0D0D1A] shadow-2xl shadow-black/50">
            {/* Title bar */}
            <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
              <div className="flex gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-white/10" />
                <div className="h-2.5 w-2.5 rounded-full bg-white/10" />
                <div className="h-2.5 w-2.5 rounded-full bg-white/10" />
              </div>
              <div className="ml-3 flex-1">
                <div className="mx-auto max-w-xs rounded-md bg-white/5 px-3 py-1 text-center font-mono text-[10px] text-white/25">
                  app.weeklyplan.io
                </div>
              </div>
            </div>

            {/* Video area */}
            <div className="relative aspect-video bg-bg-sidebar">
              <video
                className="h-full w-full"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
              >
                <source src="/demo.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
