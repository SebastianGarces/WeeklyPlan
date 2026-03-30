"use client";

import Link from "next/link";
import { Target } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";

export function LandingNav() {
  const { scrollY } = useScroll();
  const bgOpacity = useTransform(scrollY, [0, 100], [0, 1]);
  const borderOpacity = useTransform(scrollY, [0, 100], [0, 0.15]);

  return (
    <motion.nav
      className="fixed top-0 right-0 left-0 z-50"
      style={{
        backgroundColor: useTransform(bgOpacity, (v) => `rgba(26, 26, 46, ${v})`),
        borderBottomColor: useTransform(borderOpacity, (v) => `rgba(255, 255, 255, ${v})`),
        borderBottomWidth: 1,
        backdropFilter: "blur(12px)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-primary">
            <Target size={16} className="text-white" />
          </div>
          <span className="text-[15px] font-bold text-white">WeeklyPlan</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {["Features", "AI", "Architecture", "Technical"].map((label) => (
            <a
              key={label}
              href={`#${label.toLowerCase()}`}
              className="text-[13px] font-medium text-white/50 transition-colors hover:text-white"
            >
              {label}
            </a>
          ))}
        </div>

        <Link
          href="/login"
          className="inline-flex h-9 items-center rounded-md border border-white/20 px-4 text-[13px] font-medium text-white transition-all hover:border-white/40 hover:bg-white/5"
        >
          Sign In
        </Link>
      </div>
    </motion.nav>
  );
}
