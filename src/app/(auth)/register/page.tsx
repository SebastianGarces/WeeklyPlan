import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { RegisterForm } from "@/components/auth/register-form";
import Link from "next/link";
import { Target, GitPullRequest, Users, History } from "lucide-react";

const features = [
  { icon: Target, title: "RCDO Alignment", description: "Map every commit to Rally Cries, Defining Objectives, and measurable Outcomes." },
  { icon: GitPullRequest, title: "Weekly Reconciliation", description: "Track done, partial, and carry-forward status for complete transparency." },
  { icon: Users, title: "Team Visibility", description: "Managers see real-time team capacity, alignment, and completion metrics." },
  { icon: History, title: "Historical Tracking", description: "Week-over-week performance trends and completion streaks." },
];

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user) redirect("/commits");

  return (
    <div className="flex min-h-screen">
      {/* Features Panel */}
      <div className="hidden w-1/2 bg-bg-sidebar p-12 lg:flex lg:flex-col lg:justify-center">
        <div className="mb-2 flex items-center gap-2">
          <Target size={24} className="text-accent-primary" />
          <span className="text-xl font-bold text-text-inverse">WeeklyPlan</span>
        </div>
        <h2 className="mb-2 text-3xl font-bold text-text-inverse">Built for Execution</h2>
        <p className="mb-10 text-sm text-text-inverse/60">Clarity over noise. Precision over busywork.</p>
        <div className="space-y-6">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-bg-sidebar-hover">
                <Icon size={20} className="text-accent-primary" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-text-inverse">{title}</h3>
                <p className="mt-0.5 text-xs text-text-inverse/60">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex w-full items-center justify-center bg-bg-surface lg:w-1/2">
        <div className="w-full max-w-md p-8">
          <h1 className="mb-2 text-2xl font-bold text-text-primary">Create your workspace</h1>
          <p className="mb-8 text-sm text-text-secondary">Get started with WeeklyPlan</p>
          <RegisterForm />
          <p className="mt-6 text-center text-sm text-text-secondary">
            Already have an account?{" "}
            <Link href="/login" className="text-accent-primary hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
