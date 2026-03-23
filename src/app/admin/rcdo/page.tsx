import type { Metadata } from "next";
import { resolveSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAdminRcdoHierarchy } from "@/actions/admin";
import dynamic from "next/dynamic";
import { PageHeader } from "@/components/layout/page-header";

const RcdoManager = dynamic(() =>
  import("@/components/admin/rcdo-manager").then((mod) => mod.RcdoManager)
);

export const metadata: Metadata = { title: "RCDO Management" };

export default async function AdminRcdoPage() {
  const session = await resolveSession();
  if (!session?.user) redirect("/login");

  const hierarchy = await getAdminRcdoHierarchy();

  return (
    <div>
      <PageHeader
        title="RCDO Management"
        subtitle="Manage Rally Cries, Defining Objectives, and Outcomes"
      />
      <RcdoManager hierarchy={hierarchy} />
    </div>
  );
}
