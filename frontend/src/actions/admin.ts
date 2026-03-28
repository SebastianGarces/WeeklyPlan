"use server";

import { revalidatePath } from "next/cache";
import { apiServer } from "@/lib/api/server";

export async function createRallyCryAction(data: { name: string; description?: string }) {
  await apiServer("/api/admin/rally-cries", { method: "POST", body: JSON.stringify(data) });
  revalidatePath("/admin/rcdo");
  revalidatePath("/manager/rcdo");
}

export async function updateRallyCryAction(id: string, data: { name?: string; description?: string; isActive?: boolean; sortOrder?: number }) {
  await apiServer(`/api/admin/rally-cries/${id}`, { method: "PATCH", body: JSON.stringify(data) });
  revalidatePath("/admin/rcdo");
  revalidatePath("/manager/rcdo");
}

export async function deleteRallyCryAction(id: string) {
  await apiServer(`/api/admin/rally-cries/${id}`, { method: "DELETE" });
  revalidatePath("/admin/rcdo");
  revalidatePath("/manager/rcdo");
}

export async function createDefiningObjectiveAction(data: { rallyCryId: string; name: string; description?: string }) {
  await apiServer("/api/admin/defining-objectives", { method: "POST", body: JSON.stringify(data) });
  revalidatePath("/admin/rcdo");
  revalidatePath("/manager/rcdo");
}

export async function updateDefiningObjectiveAction(id: string, data: { name?: string; description?: string; sortOrder?: number }) {
  await apiServer(`/api/admin/defining-objectives/${id}`, { method: "PATCH", body: JSON.stringify(data) });
  revalidatePath("/admin/rcdo");
  revalidatePath("/manager/rcdo");
}

export async function deleteDefiningObjectiveAction(id: string) {
  await apiServer(`/api/admin/defining-objectives/${id}`, { method: "DELETE" });
  revalidatePath("/admin/rcdo");
  revalidatePath("/manager/rcdo");
}

export async function createOutcomeAction(data: { definingObjectiveId: string; name: string; description?: string }) {
  await apiServer("/api/admin/outcomes", { method: "POST", body: JSON.stringify(data) });
  revalidatePath("/admin/rcdo");
  revalidatePath("/manager/rcdo");
}

export async function updateOutcomeAction(id: string, data: { name?: string; description?: string; sortOrder?: number }) {
  await apiServer(`/api/admin/outcomes/${id}`, { method: "PATCH", body: JSON.stringify(data) });
  revalidatePath("/admin/rcdo");
  revalidatePath("/manager/rcdo");
}

export async function deleteOutcomeAction(id: string) {
  await apiServer(`/api/admin/outcomes/${id}`, { method: "DELETE" });
  revalidatePath("/admin/rcdo");
  revalidatePath("/manager/rcdo");
}

export async function getRallyCryImpactAction(rallyCryId: string): Promise<{ commitCount: number }> {
  return apiServer<{ commitCount: number }>(`/api/admin/rally-cries/${rallyCryId}/impact`);
}
