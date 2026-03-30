"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Target, ArrowRight } from "lucide-react";

export function CtaFooter() {
  return (
    <footer className="border-t border-white/5 bg-bg-sidebar">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <h2 className="mb-4 text-3xl font-bold text-white">
            See it live
          </h2>
          <p className="mx-auto mb-8 max-w-md text-[15px] text-white/40">
            Sign in with the demo account to explore the full application — team dashboard,
            AI insights, reconciliation workflows, and more.
          </p>
          <div className="mb-4 flex items-center justify-center gap-4">
            <Link
              href="/login"
              className="group inline-flex h-12 items-center gap-2 rounded-lg bg-accent-primary px-6 text-[14px] font-semibold text-white transition-all hover:bg-accent-primary-hover"
            >
              Sign In
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href="/register"
              className="inline-flex h-12 items-center rounded-lg border border-white/15 px-6 text-[14px] font-medium text-white/70 transition-all hover:border-white/30 hover:text-white"
            >
              Create Account
            </Link>
          </div>
          <div className="mt-2 rounded-md bg-white/[0.03] border border-white/5 inline-flex items-center gap-3 px-4 py-2">
            <span className="font-mono text-[11px] text-white/30">Demo credentials:</span>
            <code className="font-mono text-[11px] text-accent-primary/60">jordan@example.com</code>
            <span className="text-white/15">/</span>
            <code className="font-mono text-[11px] text-accent-primary/60">password123</code>
          </div>
        </motion.div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/5 px-6 py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Target size={14} className="text-accent-primary/50" />
            <span className="text-[12px] text-white/25">WeeklyPlan</span>
          </div>
          <span className="text-[11px] text-white/20">
            Built with Next.js, Spring Boot, and Claude
          </span>
        </div>
      </div>
    </footer>
  );
}
