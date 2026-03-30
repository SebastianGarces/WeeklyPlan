"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { loginAction } from "@/actions/auth";
import { Users, Shield, Crown } from "lucide-react";

const DEMO_ACCOUNTS = [
  { email: "jordan@example.com", name: "Jordan Manager", role: "manager", icon: Crown },
  { email: "dana.kim@example.com", name: "Dana Kim", role: "admin", icon: Shield },
  { email: "alex@example.com", name: "Alex Johnson", role: "member", icon: Users },
  { email: "sarah@example.com", name: "Sarah Miller", role: "member", icon: Users },
] as const;

const DEMO_PASSWORD = "password123";

const roleBadgeVariant: Record<string, "locked" | "reconciled" | "draft"> = {
  manager: "locked",
  admin: "reconciled",
  member: "draft",
};

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [signingInAs, setSigningInAs] = useState<string | null>(null);

  async function handleLogin(email: string, password: string) {
    setLoading(true);
    setError("");

    const result = await loginAction(email, password);
    if (result.success) {
      router.push("/commits");
    } else {
      setError(result.error || "Invalid email or password");
      setLoading(false);
      setSigningInAs(null);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    await handleLogin(email, password);
  }

  async function handleDemoLogin(email: string) {
    setSigningInAs(email);
    await handleLogin(email, DEMO_PASSWORD);
  }

  const isDisabled = loading || !!signingInAs;

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md bg-status-carry-bg p-3 text-sm text-status-carry">
            {error}
          </div>
        )}
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-text-primary">
            Email
          </label>
          <Input id="email" name="email" type="email" required placeholder="you@example.com" />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-text-primary">
            Password
          </label>
          <Input id="password" name="password" type="password" required placeholder="••••••••" />
        </div>
        <Button type="submit" className="w-full" disabled={isDisabled}>
          {loading && !signingInAs ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      {/* Demo Accounts */}
      <div className="border-t border-border-default pt-5">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
          Quick Sign In
        </p>
        <div className="space-y-2">
          {DEMO_ACCOUNTS.map((account) => {
            const Icon = account.icon;
            const isSigningIn = signingInAs === account.email;
            return (
              <button
                key={account.email}
                type="button"
                disabled={isDisabled}
                onClick={() => handleDemoLogin(account.email)}
                className="flex w-full items-center gap-3 rounded-lg border border-border-default bg-bg-primary px-4 py-3 text-left transition-colors hover:border-border-strong hover:bg-bg-surface disabled:opacity-50"
              >
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-bg-surface">
                  <Icon size={14} className="text-text-secondary" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">
                    {account.name}
                  </p>
                  <p className="text-xs text-text-muted truncate">{account.email}</p>
                </div>
                <Badge variant={roleBadgeVariant[account.role]}>
                  {account.role}
                </Badge>
                {isSigningIn && (
                  <span className="text-xs text-accent-primary">Signing in...</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
