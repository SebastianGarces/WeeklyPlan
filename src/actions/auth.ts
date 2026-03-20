"use server";

import { hash } from "bcryptjs";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

export async function register(
  prevState: { error: string } | null | undefined,
  formData: FormData
) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!name || !email || !password) {
    return { error: "All fields are required" };
  }

  try {
    const passwordHash = await hash(password, 10);
    await db
      .insert(users)
      .values({ name, email, passwordHash })
      .returning();
    return null;
  } catch {
    return { error: "Registration failed. Email may already be in use." };
  }
}
