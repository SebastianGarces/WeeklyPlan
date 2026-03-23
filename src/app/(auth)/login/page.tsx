import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginForm } from "@/components/auth/login-form";
import Link from "next/link";
import { Target } from "lucide-react";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/commits");

  return (
    <div className="flex min-h-screen">
      {/* Branding Panel — hidden on mobile */}
      <div className="hidden w-1/2 bg-bg-sidebar p-12 lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="mb-8 flex items-center gap-2">
            <Target size={28} className="text-accent-primary" />
            <span className="text-2xl font-bold text-text-inverse">WeeklyPlan</span>
          </div>
          <h2 className="mb-4 text-3xl font-bold text-text-inverse">
            Align your team with precision
          </h2>
          <p className="text-base text-text-inverse/70">
            The RCDO framework connects daily work to strategic Rally Cries through Defining Objectives and measurable Outcomes.
          </p>
        </div>
        <blockquote className="border-l-2 border-accent-primary pl-4">
          <p className="text-sm italic text-text-inverse/60">
            &ldquo;The only tool that respects the density of my professional life while keeping the interface silent.&rdquo;
          </p>
          <footer className="mt-2 text-xs text-text-inverse/40">
            — Senior Project Architect
          </footer>
        </blockquote>
      </div>

      {/* Form Panel */}
      <div className="flex w-full items-center justify-center bg-bg-surface lg:w-1/2">
        <div className="w-full max-w-md p-8">
          <h1 className="mb-2 text-2xl font-bold text-text-primary">Welcome back</h1>
          <p className="mb-8 text-sm text-text-secondary">Sign in to your workspace</p>
          <LoginForm />
          <p className="mt-6 text-center text-sm text-text-secondary">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-accent-primary hover:underline">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
