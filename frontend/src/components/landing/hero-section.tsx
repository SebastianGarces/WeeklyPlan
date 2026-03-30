"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

const techStack = [
  { label: "Next.js 16", color: "#fff" },
  { label: "React 19", color: "#61DAFB" },
  { label: "Spring Boot 3.4", color: "#6DB33F" },
  { label: "Java 21", color: "#ED8B00" },
  { label: "PostgreSQL", color: "#4169E1" },
  { label: "TypeScript 5", color: "#3178C6" },
  { label: "Tailwind v4", color: "#38BDF8" },
  { label: "Claude AI", color: "#D4A574" },
];

export function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg-sidebar">
      {/* Grid background */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.03]">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Radial glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20"
        style={{
          background: "radial-gradient(circle, #2563EB 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-status-reconciled" />
          <span className="text-[12px] font-medium tracking-wide text-white/60">
            FULL-STACK ENGINEERING PROJECT
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-6 text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.05] font-bold tracking-tight text-white"
        >
          Align weekly work to
          <br />
          <span className="text-accent-primary">what actually matters</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mx-auto mb-10 max-w-xl text-[16px] leading-relaxed text-white/50"
        >
          A team commitment tracking platform built on the RCDO framework —
          Rally Cries, Defining Objectives, and Outcomes. AI-powered insights,
          real-time team analytics, and weekly reconciliation workflows.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mb-16 flex items-center justify-center gap-4"
        >
          <Link
            href="/login"
            className="group inline-flex h-12 items-center gap-2 rounded-lg bg-accent-primary px-6 text-[14px] font-semibold text-white transition-all hover:bg-accent-primary-hover"
          >
            Explore the App
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#demo"
            className="inline-flex h-12 items-center rounded-lg border border-white/15 px-6 text-[14px] font-medium text-white/70 transition-all hover:border-white/30 hover:text-white"
          >
            Watch Demo
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          {techStack.map((tech, i) => (
            <motion.span
              key={tech.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.7 + i * 0.05 }}
              className="rounded-md border border-white/8 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-white/40 transition-colors hover:border-white/15 hover:text-white/60"
            >
              <span
                className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: tech.color, opacity: 0.6 }}
              />
              {tech.label}
            </motion.span>
          ))}
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-32 bg-gradient-to-t from-bg-sidebar to-transparent" />
    </section>
  );
}
