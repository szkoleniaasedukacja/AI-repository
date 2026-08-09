"use client";

import { BoardTask } from "@/components/scrum/scrum-project-view";
import { moveTaskToSprintAction } from "@/lib/actions/task-actions";
import { TaskCard } from "@/components/scrum/task-card";
import { useTransition } from "react";

export function ProductBacklog({
  tasks,
  projectId,
  sprintId,
  canManage,
}: {
  tasks: BoardTask[];
  projectId: string;
  sprintId: string | null;
  canManage: boolean;
}) {
  const [pending, startTransition] = useTransition();

  if (tasks.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
        Backlog produktu jest pusty.
      </p>
    );
  }

  return (
    <ul className="space-y-2" aria-busy={pending}>
      {tasks.map((task) => (
        <li key={task.id}>
          <TaskCard task={task} variant="backlog">
            {canManage && sprintId && (
              <button
                type="button"
                className="text-xs font-medium text-brand-600 hover:underline"
                disabled={pending}
                onClick={() =>
                  startTransition(() => moveTaskToSprintAction(task.id, sprintId))
                }
              >
                Dodaj do sprintu
              </button>
            )}
          </TaskCard>
        </li>
      ))}
    </ul>
  );
}
