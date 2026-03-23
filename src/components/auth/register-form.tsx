"use client";

import { useActionState } from "react";
import { register } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(register, null);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <div className="rounded-md bg-status-carry-bg p-3 text-sm text-status-carry">
          {state.error}
        </div>
      )}
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium text-text-primary">
          Name
        </label>
        <Input id="name" name="name" required placeholder="Your name" />
      </div>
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
        <p className="mt-1 text-xs text-text-muted">Minimum 8 characters with at least one number</p>
      </div>
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Initializing..." : "Initialize Workspace"}
      </Button>
    </form>
  );
}
