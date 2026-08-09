"use server";

import { prisma } from "@/lib/db/prisma";
import { requireSessionUser } from "@/lib/auth/session";
import {
  requirePermission,
  Permission,
  ForbiddenError,
} from "@/lib/rbac";
import { projectSchema, sprintSchema } from "@/lib/validation/schemas";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/actions/auth-actions";
import { TaskStatus } from "@prisma/client";

export async function listProjectsAction(): Promise<
  ActionResult<
    {
      id: string;
      name: string;
      description: string | null;
      _count: { tasks: number; sprints: number };
    }[]
  >
> {
  try {
    const session = await requireSessionUser();

    if (session.role === "USER") {
      requirePermission(session.role, Permission.VIEW_ASSIGNED_TASKS);
      const projects = await prisma.project.findMany({
        where: {
          tasks: { some: { assigneeId: session.id } },
        },
        include: { _count: { select: { tasks: true, sprints: true } } },
      });
      return { success: true, data: projects };
    }

    requirePermission(session.role, Permission.VIEW_ALL_PROJECTS);

    const projects = await prisma.project.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { tasks: true, sprints: true } } },
    });
    return { success: true, data: projects };
  } catch (e) {
    return { success: false, error: errMsg(e) };
  }
}

export async function createProjectAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  try {
    const session = await requireSessionUser();
    requirePermission(session.role, Permission.MANAGE_PROJECTS);

    const parsed = projectSchema.safeParse({
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? "") || undefined,
    });
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Błąd" };
    }

    const project = await prisma.project.create({ data: parsed.data });
    revalidatePath("/dashboard");
    return { success: true, data: { id: project.id } };
  } catch (e) {
    return { success: false, error: errMsg(e) };
  }
}

export async function getProjectBoardAction(projectId: string): Promise<
  ActionResult<{
    project: { id: string; name: string; description: string | null };
    activeSprint: {
      id: string;
      name: string;
      goal: string | null;
      startDate: Date;
      endDate: Date;
    } | null;
    sprints: { id: string; name: string; isActive: boolean }[];
    productBacklog: BoardTask[];
    sprintTasks: BoardTask[];
    assignableUsers: { id: string; name: string; email: string }[];
  }>
> {
  try {
    const session = await requireSessionUser();
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        sprints: { orderBy: { startDate: "desc" } },
        tasks: {
          include: {
            assignee: { select: { id: true, name: true, email: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!project) return { success: false, error: "Projekt nie istnieje" };

    await assertProjectAccess(session.id, session.role, projectId);

    const canSeeAll = hasPerm(session.role, Permission.MANAGE_ALL_TASKS);
    const tasks = canSeeAll
      ? project.tasks
      : project.tasks.filter((t) => t.assigneeId === session.id);

    const productBacklog = tasks
      .filter((t) => !t.inSprint)
      .map(mapTask);
    const sprintTasks = tasks.filter((t) => t.inSprint).map(mapTask);

    const activeSprint =
      project.sprints.find((s) => s.isActive) ??
      project.sprints[0] ??
      null;

    const assignableUsers =
      hasPerm(session.role, Permission.ASSIGN_TASKS)
        ? await prisma.user.findMany({
            where: { role: { in: ["USER", "MANAGER", "ADMIN"] } },
            select: { id: true, name: true, email: true },
            orderBy: { name: "asc" },
          })
        : [];

    return {
      success: true,
      data: {
        project: {
          id: project.id,
          name: project.name,
          description: project.description,
        },
        activeSprint: activeSprint
          ? {
              id: activeSprint.id,
              name: activeSprint.name,
              goal: activeSprint.goal,
              startDate: activeSprint.startDate,
              endDate: activeSprint.endDate,
            }
          : null,
        sprints: project.sprints.map((s) => ({
          id: s.id,
          name: s.name,
          isActive: s.isActive,
        })),
        productBacklog,
        sprintTasks,
        assignableUsers,
      },
    };
  } catch (e) {
    return { success: false, error: errMsg(e) };
  }
}

type BoardTask = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: string;
  storyPoints: number | null;
  inSprint: boolean;
  sprintId: string | null;
  assignee: { id: string; name: string; email: string } | null;
};

function mapTask(t: {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: string;
  storyPoints: number | null;
  inSprint: boolean;
  sprintId: string | null;
  assignee: { id: string; name: string; email: string } | null;
}): BoardTask {
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,
    storyPoints: t.storyPoints,
    inSprint: t.inSprint,
    sprintId: t.sprintId,
    assignee: t.assignee,
  };
}

export async function createSprintAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const session = await requireSessionUser();
    requirePermission(session.role, Permission.MANAGE_SPRINTS);

    const parsed = sprintSchema.safeParse({
      projectId: String(formData.get("projectId") ?? ""),
      name: String(formData.get("name") ?? ""),
      goal: String(formData.get("goal") ?? "") || undefined,
      startDate: String(formData.get("startDate") ?? ""),
      endDate: String(formData.get("endDate") ?? ""),
      isActive: formData.get("isActive") === "on",
    });

    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Błąd" };
    }

    const start = new Date(parsed.data.startDate);
    const end = new Date(parsed.data.endDate);
    if (end < start) {
      return { success: false, error: "Data zakończenia musi być po dacie rozpoczęcia" };
    }

    if (parsed.data.isActive) {
      await prisma.sprint.updateMany({
        where: { projectId: parsed.data.projectId },
        data: { isActive: false },
      });
    }

    await prisma.sprint.create({
      data: {
        projectId: parsed.data.projectId,
        name: parsed.data.name,
        goal: parsed.data.goal,
        startDate: start,
        endDate: end,
        isActive: parsed.data.isActive ?? false,
      },
    });

    revalidatePath(`/dashboard/projects/${parsed.data.projectId}`);
    return { success: true };
  } catch (e) {
    return { success: false, error: errMsg(e) };
  }
}

export async function setActiveSprintAction(sprintId: string): Promise<ActionResult> {
  try {
    const session = await requireSessionUser();
    requirePermission(session.role, Permission.MANAGE_SPRINTS);

    const sprint = await prisma.sprint.findUnique({ where: { id: sprintId } });
    if (!sprint) return { success: false, error: "Sprint nie istnieje" };

    await prisma.sprint.updateMany({
      where: { projectId: sprint.projectId },
      data: { isActive: false },
    });
    await prisma.sprint.update({
      where: { id: sprintId },
      data: { isActive: true },
    });

    revalidatePath(`/dashboard/projects/${sprint.projectId}`);
    return { success: true };
  } catch (e) {
    return { success: false, error: errMsg(e) };
  }
}

function hasPerm(role: Parameters<typeof requirePermission>[0], p: Permission) {
  try {
    requirePermission(role, p);
    return true;
  } catch {
    return false;
  }
}

async function assertProjectAccess(
  userId: string,
  role: Parameters<typeof requirePermission>[0],
  projectId: string,
) {
  if (hasPerm(role, Permission.VIEW_ALL_PROJECTS)) return;

  requirePermission(role, Permission.VIEW_ASSIGNED_TASKS);

  const assigned = await prisma.task.findFirst({
    where: { projectId, assigneeId: userId },
  });
  if (!assigned) {
    throw new ForbiddenError("Brak dostępu do tego projektu");
  }
}

function errMsg(e: unknown): string {
  if (e instanceof ForbiddenError) return e.message;
  if (e instanceof Error) return e.message;
  return "Operacja nie powiodła się";
}
