import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    name: "weekly-commit-module",
    version: "0.1.0",
    routes: [
      { path: "/commits", label: "My Commits" },
      { path: "/plan", label: "Plan Overview" },
      { path: "/reconciliation", label: "Reconciliation" },
      { path: "/history", label: "Week History" },
      { path: "/manager", label: "Team Dashboard", requiredRole: "manager" },
    ],
    auth: {
      tokenHeader: "X-PA-Auth-Token",
      tokenCookie: "pa_session_token",
      sessionShape: {
        user: { id: "string", name: "string", email: "string", role: "string" },
      },
    },
    healthCheck: "/api/health",
  });
}
