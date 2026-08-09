"use server";

import { prisma } from "@/lib/db/prisma";
import { requireSessionUser } from "@/lib/auth/session";
import {
  requirePermission,
  Permission,
  ForbiddenError,
} from "@/lib/rbac";
import { taskSchema, taskUpdateSchema, taskStatusSchema } from "@/lib/validation/schemas";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/actions/auth-actions";
import { TaskStatus } from "@prisma/client";

export async function createTaskAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  try {
    const session = await requireSessionUser();
    requirePermission(session.role, Permission.MANAGE_ALL_TASKS);

    const parsed = taskSchema.safeParse({
      projectId: String(formData.get("projectId") ?? ""),
      title: String(formData.get("title") ?? ""),
      description: String(formData.get("description") ?? "") || undefined,
      priority: formData.get("priority") ? String(formData.get("priority")) : undefined,
      storyPoints: formData.get("storyPoints")
        ? Number(formData.get("storyPoints"))
        : undefined,
      sprintId: formData.get("sprintId") ? String(formData.get("sprintId")) : null,
      assigneeId: formData.get("assigneeId")
        ? String(formData.get("assigneeId"))
        : null,
      inSprint: formData.get("inSprint") === "on" || formData.get("inSprint") === "true",
      status: formData.get("status") ? String(formData.get("status")) : undefined,
    });

    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Błąd walidacji" };
    }

    if (parsed.data.assigneeId) {
      requirePermission(session.role, Permission.ASSIGN_TASKS);
    }

    const task = await prisma.task.create({
      data: {
        projectId: parsed.data.projectId,
        title: parsed.data.title,
        description: parsed.data.description,
        priority: parsed.data.priority ?? "MEDIUM",
        storyPoints: parsed.data.storyPoints ?? null,
        sprintId: parsed.data.inSprint ? parsed.data.sprintId ?? null : null,
        inSprint: parsed.data.inSprint ?? false,
        assigneeId: parsed.data.assigneeId ?? null,
        status: parsed.data.status ?? "TODO",
        creatorId: session.id,
      },
    });

    revalidatePath(`/dashboard/projects/${parsed.data.projectId}`);
    return { success: true, data: { id: task.id } };
  } catch (e) {
    return { success: false, error: errMsg(e) };
  }
}

export async function updateTaskAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const session = await requireSessionUser();

    const parsed = taskUpdateSchema.safeParse({
      id: String(formData.get("id") ?? ""),
      title: formData.get("title") ? String(formData.get("title")) : undefined,
      description: formData.has("description")
        ? String(formData.get("description") ?? "")
        : undefined,
      priority: formData.get("priority") ? String(formData.get("priority")) : undefined,
      storyPoints: formData.get("storyPoints")
        ? Number(formData.get("storyPoints"))
        : undefined,
      sprintId: formData.has("sprintId")
        ? String(formData.get("sprintId") ?? "") || null
        : undefined,
      assigneeId: formData.has("assigneeId")
        ? String(formData.get("assigneeId") ?? "") || null
        : undefined,
      inSprint: formData.has("inSprint")
        ? formData.get("inSprint") === "on" || formData.get("inSprint") === "true"
        : undefined,
      status: formData.get("status") ? String(formData.get("status")) : undefined,
    });

    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Błąd" };
    }

    const existing = await prisma.task.findUnique({
      where: { id: parsed.data.id },
    });
    if (!existing) return { success: false, error: "Zadanie nie istnieje" };

    const isManager = canManageTasks(session.role);
    const isAssignee = existing.assigneeId === session.id;

    if (!isManager && !isAssignee) {
      throw new ForbiddenError("Brak uprawnień do edycji zadania");
    }

    if (!isManager) {
      const allowed: Partial<typeof parsed.data> = { id: parsed.data.id };
      if (parsed.data.status) allowed.status = parsed.data.status;
      return applyTaskUpdate(existing.projectId, allowed, existing);
    }

    if (
      parsed.data.assigneeId !== undefined &&
      parsed.data.assigneeId !== existing.assigneeId
    ) {
      requirePermission(session.role, Permission.ASSIGN_TASKS);
    }

    return applyTaskUpdate(existing.projectId, parsed.data, existing);
  } catch (e) {
    return { success: false, error: errMsg(e) };
  }
}

export async function updateTaskStatusAction(
  taskId: string,
  status: TaskStatus,
): Promise<ActionResult> {
  try {
    const session = await requireSessionUser();
    const parsed = taskStatusSchema.safeParse({ id: taskId, status });
    if (!parsed.success) {
      return { success: false, error: "Nieprawidłowy status" };
    }

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) return { success: false, error: "Zadanie nie istnieje" };

    if (canManageTasks(session.role)) {
      await prisma.task.update({
        where: { id: taskId },
        data: { status: parsed.data.status },
      });
      revalidatePath(`/dashboard/projects/${task.projectId}`);
      return { success: true };
    }

    if (task.assigneeId !== session.id) {
      throw new ForbiddenError("Możesz aktualizować tylko swoje zadania");
    }
    requirePermission(session.role, Permission.UPDATE_OWN_TASK_STATUS);

    await prisma.task.update({
      where: { id: taskId },
      data: { status: parsed.data.status },
    });
    revalidatePath(`/dashboard/projects/${task.projectId}`);
    return { success: true };
  } catch (e) {
    return { success: false, error: errMsg(e) };
  }
}

export async function moveTaskToSprintAction(
  taskId: string,
  sprintId: string | null,
): Promise<ActionResult> {
  try {
    const session = await requireSessionUser();
    requirePermission(session.role, Permission.MANAGE_ALL_TASKS);

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) return { success: false, error: "Zadanie nie istnieje" };

    await prisma.task.update({
      where: { id: taskId },
      data: {
        inSprint: !!sprintId,
        sprintId,
      },
    });

    revalidatePath(`/dashboard/projects/${task.projectId}`);
    return { success: true };
  } catch (e) {
    return { success: false, error: errMsg(e) };
  }
}

async function applyTaskUpdate(
  projectId: string,
  data: {
    id: string;
    title?: string;
    description?: string;
    priority?: "LOW" | "MEDIUM" | "HIGH";
    storyPoints?: number | null;
    sprintId?: string | null;
    assigneeId?: string | null;
    inSprint?: boolean;
    status?: TaskStatus;
  },
  existing: { inSprint: boolean; sprintId: string | null },
): Promise<ActionResult> {
  const inSprint = data.inSprint ?? existing.inSprint;
  await prisma.task.update({
    where: { id: data.id },
    data: {
      title: data.title,
      description: data.description,
      priority: data.priority,
      storyPoints: data.storyPoints,
      assigneeId: data.assigneeId,
      status: data.status,
      inSprint,
      sprintId: inSprint ? (data.sprintId ?? existing.sprintId) : null,
    },
  });
  revalidatePath(`/dashboard/projects/${projectId}`);
  return { success: true };
}

function canManageTasks(role: Parameters<typeof requirePermission>[0]) {
  try {
    requirePermission(role, Permission.MANAGE_ALL_TASKS);
    return true;
  } catch {
    return false;
  }
}

function errMsg(e: unknown): string {
  if (e instanceof ForbiddenError) return e.message;
  if (e instanceof Error) return e.message;
  return "Operacja nie powiodła się";
}
