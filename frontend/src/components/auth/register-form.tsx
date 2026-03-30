"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerAction } from "@/actions/auth";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsPending(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const result = await registerAction(name, email, password);
    if (result.success) {
      router.push("/commits");
    } else {
      setError(result.error || "Registration failed");
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md bg-status-carry-bg p-3 text-sm text-status-carry">
          {error}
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
