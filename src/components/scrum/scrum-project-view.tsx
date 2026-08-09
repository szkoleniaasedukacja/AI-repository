"use client";

import { formatDate } from "@/lib/utils";
import { SprintPanel } from "@/components/scrum/sprint-panel";
import { ProductBacklog } from "@/components/scrum/product-backlog";
import { KanbanBoard } from "@/components/scrum/kanban-board";
import { CreateTaskForm } from "@/components/scrum/create-task-form";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export type BoardData = {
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
};

export type BoardTask = {
  id: string;
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  priority: string;
  storyPoints: number | null;
  inSprint: boolean;
  sprintId: string | null;
  assignee: { id: string; name: string; email: string } | null;
};

type Permissions = {
  manageTasks: boolean;
  manageSprints: boolean;
  assignTasks: boolean;
  updateOwnStatus: boolean;
};

export function ScrumProjectView({
  data,
  permissions,
  currentUserId,
}: {
  data: BoardData;
  permissions: Permissions;
  currentUserId: string;
}) {
  const sprintId = data.activeSprint?.id ?? data.sprints[0]?.id ?? null;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <Link
          href="/dashboard"
          className="mb-4 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Wszystkie projekty
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">{data.project.name}</h1>
        {data.project.description && (
          <p className="mt-1 text-slate-600">{data.project.description}</p>
        )}
      </div>

      <SprintPanel
        projectId={data.project.id}
        activeSprint={data.activeSprint}
        sprints={data.sprints}
        canManage={permissions.manageSprints}
      />

      {permissions.manageTasks && (
        <CreateTaskForm
          projectId={data.project.id}
          sprintId={sprintId}
          assignableUsers={data.assignableUsers}
          canAssign={permissions.assignTasks}
        />
      )}

      <section aria-labelledby="product-backlog-heading">
        <h2 id="product-backlog-heading" className="mb-3 text-lg font-semibold">
          Backlog produktu
        </h2>
        <ProductBacklog
          tasks={data.productBacklog}
          projectId={data.project.id}
          sprintId={sprintId}
          canManage={permissions.manageTasks}
        />
      </section>

      <section aria-labelledby="sprint-board-heading">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="sprint-board-heading" className="text-lg font-semibold">
            Sprint — tablica Kanban
          </h2>
          {data.activeSprint && (
            <p className="text-sm text-slate-600">
              {data.activeSprint.name} · {formatDate(data.activeSprint.startDate)} —{" "}
              {formatDate(data.activeSprint.endDate)}
              {data.activeSprint.goal && (
                <span className="ml-2 text-slate-500">
                  Cel: {data.activeSprint.goal}
                </span>
              )}
            </p>
          )}
        </div>
        <KanbanBoard
          tasks={data.sprintTasks}
          permissions={permissions}
          currentUserId={currentUserId}
        />
      </section>
    </div>
  );
}
