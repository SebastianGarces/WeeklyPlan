"use client";

import { motion } from "motion/react";

const frontendTech = ["Next.js 16", "React 19", "TypeScript 5", "Tailwind v4", "Motion", "Vitest"];
const backendTech = ["Spring Boot 3.4", "Java 21", "Spring Security", "JWT Auth", "Flyway", "JPA / Hibernate"];
const dataTech = ["PostgreSQL 17", "7 Migrations", "Relational Schema"];
const aiTech = ["OpenRouter API", "Claude Sonnet", "SHA-256 Cache"];

const tierVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

function TechBadge({ label }: { label: string }) {
  return (
    <span className="rounded border border-white/8 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-white/40">
      {label}
    </span>
  );
}

function TierBox({
  title,
  color,
  techs,
  delay,
}: {
  title: string;
  color: string;
  techs: string[];
  delay: number;
}) {
  return (
    <motion.div
      variants={tierVariants}
      transition={{ duration: 0.5, delay }}
      className="flex flex-col rounded-xl border bg-white/[0.02] p-5"
      style={{ borderColor: `${color}30` }}
    >
      <div className="mb-4 flex items-center gap-2">
        <div
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span
          className="font-mono text-[11px] font-semibold tracking-wider"
          style={{ color }}
        >
          {title}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {techs.map((t) => (
          <TechBadge key={t} label={t} />
        ))}
      </div>
    </motion.div>
  );
}

function AnimatedArrow({ delay }: { delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scaleX: 0 }}
      whileInView={{ opacity: 1, scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay }}
      className="hidden items-center justify-center lg:flex"
      style={{ originX: 0 }}
    >
      <svg width="60" height="24" viewBox="0 0 60 24" fill="none">
        <motion.path
          d="M0 12 H50"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: delay + 0.2 }}
        />
        <motion.path
          d="M46 7 L54 12 L46 17"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="1.5"
          fill="none"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3, delay: delay + 0.6 }}
        />
      </svg>
    </motion.div>
  );
}

export function ArchitectureSection() {
  return (
    <section id="architecture" className="bg-bg-primary py-24">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-14"
        >
          <span className="mb-3 inline-block font-mono text-[11px] tracking-wider text-accent-primary">
            SYSTEM DESIGN
          </span>
          <h2 className="text-3xl font-bold text-text-primary">
            Architecture
          </h2>
          <p className="mt-3 max-w-lg text-[15px] text-text-secondary">
            Three-tier architecture deployed on Railway with AI integration via OpenRouter.
          </p>
        </motion.div>

        {/* Architecture diagram */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="rounded-2xl border border-border-default bg-bg-sidebar p-8 lg:p-10"
        >
          {/* Main tiers */}
          <div className="grid items-start gap-4 lg:grid-cols-[1fr,auto,1fr,auto,1fr]">
            <TierBox
              title="FRONTEND"
              color="#2563EB"
              techs={frontendTech}
              delay={0}
            />
            <AnimatedArrow delay={0.3} />
            <TierBox
              title="BACKEND"
              color="#F59E0B"
              techs={backendTech}
              delay={0.15}
            />
            <AnimatedArrow delay={0.45} />
            <div className="space-y-4">
              <TierBox
                title="DATABASE"
                color="#10B981"
                techs={dataTech}
                delay={0.3}
              />
              <TierBox
                title="AI LAYER"
                color="#8B5CF6"
                techs={aiTech}
                delay={0.4}
              />
            </div>
          </div>

          {/* Railway deployment bar */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="mt-8 rounded-lg border border-white/8 bg-white/[0.02] px-5 py-4"
          >
            <div className="mb-3 flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect width="16" height="16" rx="3" fill="rgba(255,255,255,0.1)" />
                <path d="M4 12L8 4L12 12" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              <span className="font-mono text-[11px] font-semibold tracking-wider text-white/50">
                RAILWAY DEPLOYMENT
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "PostgreSQL 17", status: "Online", color: "#10B981" },
                { label: "Spring Boot API", status: "Online", color: "#10B981" },
                { label: "Next.js Frontend", status: "Online", color: "#10B981" },
              ].map((svc) => (
                <div
                  key={svc.label}
                  className="flex items-center gap-2 rounded-md border border-white/8 bg-white/[0.02] px-3 py-1.5"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: svc.color }}
                  />
                  <span className="font-mono text-[10px] text-white/40">
                    {svc.label}
                  </span>
                  <span className="font-mono text-[9px] text-status-reconciled/60">
                    {svc.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
