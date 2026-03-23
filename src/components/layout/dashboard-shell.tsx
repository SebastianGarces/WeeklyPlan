"use client";

import { AppSidebar } from "./app-sidebar";

interface DashboardShellProps {
  userRole: string;
  userName: string;
  children: React.ReactNode;
}

export function DashboardShell({ userRole, userName, children }: DashboardShellProps) {
  return (
    <div className="flex h-screen">
      <AppSidebar userRole={userRole} userName={userName} />
      <main className="flex-1 overflow-y-auto px-10 py-8">{children}</main>
    </div>
  );
}
