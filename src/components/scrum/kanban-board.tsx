"use client";

import { BoardTask } from "@/components/scrum/scrum-project-view";
import { TaskCard } from "@/components/scrum/task-card";
import { updateTaskStatusAction } from "@/lib/actions/task-actions";
import { useTransition } from "react";

const COLUMNS: { status: BoardTask["status"]; label: string }[] = [
  { status: "TODO", label: "To Do" },
  { status: "IN_PROGRESS", label: "In Progress" },
  { status: "DONE", label: "Done" },
];

type Permissions = {
  manageTasks: boolean;
  assignTasks: boolean;
  updateOwnStatus: boolean;
};

export function KanbanBoard({
  tasks,
  permissions,
  currentUserId,
}: {
  tasks: BoardTask[];
  permissions: Permissions;
  currentUserId: string;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {COLUMNS.map((col) => (
        <KanbanColumn
          key={col.status}
          label={col.label}
          status={col.status}
          tasks={tasks.filter((t) => t.status === col.status)}
          permissions={permissions}
          currentUserId={currentUserId}
        />
      ))}
    </div>
  );
}

function KanbanColumn({
  label,
  status,
  tasks,
  permissions,
  currentUserId,
}: {
  label: string;
  status: BoardTask["status"];
  tasks: BoardTask[];
  permissions: Permissions;
  currentUserId: string;
}) {
  return (
    <section
      aria-label={label}
      className="rounded-xl bg-slate-100/80 p-3 min-h-[12rem]"
    >
      <h3 className="mb-3 px-1 text-sm font-semibold uppercase tracking-wide text-slate-600">
        {label}
        <span className="ml-2 font-normal text-slate-400">({tasks.length})</span>
      </h3>
      <ul className="space-y-2">
        {tasks.map((task) => (
          <li key={task.id}>
            <TaskCard task={task} variant="board">
              <StatusControls
                task={task}
                columnStatus={status}
                permissions={permissions}
                currentUserId={currentUserId}
              />
            </TaskCard>
          </li>
        ))}
      </ul>
    </section>
  );
}

function StatusControls({
  task,
  permissions,
  currentUserId,
}: {
  task: BoardTask;
  columnStatus: BoardTask["status"];
  permissions: Permissions;
  currentUserId: string;
}) {
  const [pending, startTransition] = useTransition();
  const canChange =
    permissions.manageTasks ||
    (permissions.updateOwnStatus && task.assignee?.id === currentUserId);

  if (!canChange) return null;

  const next: Record<BoardTask["status"], BoardTask["status"] | null> = {
    TODO: "IN_PROGRESS",
    IN_PROGRESS: "DONE",
    DONE: null,
  };
  const prev: Record<BoardTask["status"], BoardTask["status"] | null> = {
    TODO: null,
    IN_PROGRESS: "TODO",
    DONE: "IN_PROGRESS",
  };

  return (
    <div className="mt-2 flex gap-2" aria-busy={pending}>
      {prev[task.status] && (
        <button
          type="button"
          disabled={pending}
          className="text-xs text-slate-600 hover:underline"
          onClick={() =>
            startTransition(() =>
              updateTaskStatusAction(task.id, prev[task.status]!),
            )
          }
        >
          ← Cofnij
        </button>
      )}
      {next[task.status] && (
        <button
          type="button"
          disabled={pending}
          className="text-xs font-medium text-brand-600 hover:underline"
          onClick={() =>
            startTransition(() =>
              updateTaskStatusAction(task.id, next[task.status]!),
            )
          }
        >
          Przenieś →
        </button>
      )}
    </div>
  );
}
