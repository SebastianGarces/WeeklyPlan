import { apiServer } from "@/lib/api/server";
import { PageHeader } from "@/components/layout/page-header";
import { RcdoManager } from "@/components/admin/rcdo-manager";
import type { RcdoHierarchy } from "@/lib/api/types";
import {
  createRallyCryAction,
  updateRallyCryAction,
  deleteRallyCryAction,
  createDefiningObjectiveAction,
  updateDefiningObjectiveAction,
  deleteDefiningObjectiveAction,
  createOutcomeAction,
  updateOutcomeAction,
  deleteOutcomeAction,
  getRallyCryImpactAction,
} from "@/actions/admin";

const adminActions = {
  createRallyCry: createRallyCryAction,
  updateRallyCry: updateRallyCryAction,
  deleteRallyCry: deleteRallyCryAction,
  createDefiningObjective: createDefiningObjectiveAction,
  updateDefiningObjective: updateDefiningObjectiveAction,
  deleteDefiningObjective: deleteDefiningObjectiveAction,
  createOutcome: createOutcomeAction,
  updateOutcome: updateOutcomeAction,
  deleteOutcome: deleteOutcomeAction,
  getRallyCryImpact: getRallyCryImpactAction,
};

export default async function AdminRcdoPage() {
  const hierarchy = await apiServer<RcdoHierarchy[]>("/api/admin/rcdo");

  return (
    <div>
      <PageHeader title="RCDO Management" subtitle="Manage Rally Cries, Defining Objectives, and Outcomes" />
      <RcdoManager hierarchy={hierarchy} actions={adminActions} />
    </div>
  );
}
