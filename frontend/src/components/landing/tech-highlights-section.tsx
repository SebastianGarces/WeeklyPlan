"use client";

import { motion } from "motion/react";
import {
  Layers,
  Shield,
  Database,
  GripVertical,
  Server,
  Printer,
  Brain,
  TestTube,
  Rocket,
  GitBranch,
} from "lucide-react";

const highlights = [
  {
    icon: Layers,
    title: "Full-Stack Monorepo",
    detail: "Java 21 + Next.js 16 with unified Docker Compose development workflow",
  },
  {
    icon: Database,
    title: "7 Flyway Migrations",
    detail: "Versioned schema evolution with relational constraints and indexes",
  },
  {
    icon: Shield,
    title: "JWT + Role-Based Auth",
    detail: "Three roles (member, manager, admin) with hierarchical access control",
  },
  {
    icon: GitBranch,
    title: "RCDO Data Model",
    detail: "Rally Cries → Defining Objectives → Outcomes with sort-order management",
  },
  {
    icon: GripVertical,
    title: "Drag-and-Drop",
    detail: "Commit reordering with dnd-kit, optimistic updates, and priority sync",
  },
  {
    icon: Server,
    title: "Server Components",
    detail: "React 19 Server Components + Server Actions for zero-client data fetching",
  },
  {
    icon: Printer,
    title: "Print-Ready Reports",
    detail: "Weekly reports with @media print CSS for clean PDF export",
  },
  {
    icon: Brain,
    title: "AI Cache Layer",
    detail: "SHA-256 hash-validated caching with 24-hour TTL for AI responses",
  },
  {
    icon: TestTube,
    title: "544+ Tests",
    detail: "237 backend (JUnit + Mockito) and 307 frontend (Vitest + Testing Library)",
  },
  {
    icon: Rocket,
    title: "Railway Deploy",
    detail: "Three-service deployment: PostgreSQL + Spring Boot + Next.js standalone",
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export function TechHighlightsSection() {
  return (
    <section id="technical" className="bg-bg-sidebar py-24">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-14"
        >
          <span className="mb-3 inline-block font-mono text-[11px] tracking-wider text-accent-primary">
            ENGINEERING
          </span>
          <h2 className="text-3xl font-bold text-white">
            Technical highlights
          </h2>
          <p className="mt-3 max-w-lg text-[15px] text-white/40">
            Key implementation details and constraints handled.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                variants={itemVariants}
                className="group rounded-lg border border-white/6 bg-white/[0.02] p-4 transition-colors hover:border-white/12"
              >
                <Icon
                  size={16}
                  className="mb-3 text-white/25 transition-colors group-hover:text-accent-primary"
                />
                <h3 className="mb-1 text-[13px] font-semibold text-white/80">
                  {item.title}
                </h3>
                <p className="text-[11px] leading-relaxed text-white/30">
                  {item.detail}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
