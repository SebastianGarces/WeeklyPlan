"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Target,
  Pencil,
  GitPullRequest,
  History,
  Users,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const planningItems: NavItem[] = [
  { label: "My Commits", href: "/commits", icon: <Target size={18} /> },
  { label: "Plan Overview", href: "/plan", icon: <Pencil size={18} /> },
  { label: "Reconciliation", href: "/reconciliation", icon: <GitPullRequest size={18} /> },
  { label: "Week History", href: "/history", icon: <History size={18} /> },
];

const managementItems: NavItem[] = [
  { label: "Team Dashboard", href: "/manager", icon: <Users size={18} /> },
];

const adminItems: NavItem[] = [
  { label: "RCDO Management", href: "/admin/rcdo", icon: <Settings size={18} /> },
];

interface AppSidebarProps {
  userRole: string;
  userName: string;
}

export function AppSidebar({ userRole, userName }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-[240px] flex-col bg-bg-sidebar text-text-inverse">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-primary">
          <Target size={16} className="text-white" />
        </div>
        <span className="text-base font-bold">WeeklyPlan</span>
      </div>

      <nav className="flex-1 px-3 py-2">
        <SectionLabel>PLANNING</SectionLabel>
        {planningItems.map((item) => (
          <NavLink key={item.href} item={item} isActive={pathname === item.href} />
        ))}

        {(userRole === "manager" || userRole === "admin") && (
          <>
            <SectionLabel>MANAGEMENT</SectionLabel>
            {managementItems.map((item) => (
              <NavLink key={item.href} item={item} isActive={pathname.startsWith(item.href)} />
            ))}
          </>
        )}

        {userRole === "admin" && (
          <>
            <SectionLabel>ADMIN</SectionLabel>
            {adminItems.map((item) => (
              <NavLink key={item.href} item={item} isActive={pathname.startsWith(item.href)} />
            ))}
          </>
        )}
      </nav>

      <div className="border-t border-bg-sidebar-hover px-3 py-4">
        <div className="flex items-center gap-3 px-3">
          <Avatar name={userName} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{userName}</p>
            <p className="truncate text-xs text-text-muted capitalize">{userRole}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-bg-sidebar-hover hover:text-white"
            title="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2 mt-6 px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
      {children}
    </div>
  );
}

function NavLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
        isActive
          ? "bg-bg-sidebar-hover font-medium text-white"
          : "font-normal text-text-muted hover:bg-bg-sidebar-hover hover:text-white"
      )}
    >
      {item.icon}
      {item.label}
    </Link>
  );
}
