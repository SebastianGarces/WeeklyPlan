import { NextResponse } from "next/server";

export async function GET() {
  const mode = process.env.INTEGRATION_MODE || "standalone";
  const basePath = process.env.MODULE_BASE_PATH || "";

  return NextResponse.json({
    name: "weekly-commit-module",
    version: "0.1.0",
    routes: [
      { path: "/commits", label: "My Commits" },
      { path: "/plan", label: "Plan Overview" },
      { path: "/reconciliation", label: "Reconciliation" },
      { path: "/history", label: "Week History" },
      { path: "/manager", label: "Team Dashboard", requiredRole: "manager" },
      { path: "/admin/rcdo", label: "RCDO Management", requiredRole: "admin" },
    ],
    auth: {
      tokenHeader: "X-PA-Auth-Token",
      tokenCookie: "auth_token",
      injectEndpoint: "/api/auth/inject",
      bridgeEvent: "host:auth-token",
      sessionShape: {
        user: { id: "string", name: "string", email: "string", role: "string" },
      },
    },
    healthCheck: "/api/health",
    integration: {
      mode,
      bridgeVersion: "1.0.0",
      bridgeChannel: "wcm-bridge:",
      events: {
        emitted: [
          "wcm:ready",
          "wcm:navigate",
          "wcm:action-complete",
          "wcm:route-change",
          "wcm:resize",
          "wcm:error",
        ],
        consumed: [
          "host:auth-token",
          "host:theme-change",
          "host:session-update",
          "host:navigate",
        ],
      },
      iframeAttributes: {
        allow: "clipboard-write",
        sandbox: "allow-scripts allow-same-origin allow-forms allow-popups",
      },
      basePath,
    },
  });
}
