import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { RegisterForm } from "@/components/auth/register-form";
import Link from "next/link";

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user) redirect("/commits");

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-surface">
      <div className="w-full max-w-md rounded-lg bg-bg-primary p-8 shadow-sm border border-border-default">
        <h1 className="mb-6 text-center text-2xl font-bold text-text-primary">
          Create an Account
        </h1>
        <RegisterForm />
        <p className="mt-4 text-center text-sm text-text-secondary">
          Already have an account?{" "}
          <Link href="/login" className="text-accent-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
