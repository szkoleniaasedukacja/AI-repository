import { BoardTask } from "@/components/scrum/scrum-project-view";
import { cn } from "@/lib/utils";

const priorityClass: Record<string, string> = {
  HIGH: "bg-red-100 text-red-800",
  MEDIUM: "bg-amber-100 text-amber-800",
  LOW: "bg-slate-100 text-slate-600",
};

export function TaskCard({
  task,
  variant,
  children,
}: {
  task: BoardTask;
  variant: "backlog" | "board";
  children?: React.ReactNode;
}) {
  return (
    <article
      className={cn(
        "rounded-lg border border-slate-200 bg-white p-3 shadow-sm",
        variant === "board" && "text-sm",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-medium text-slate-900">{task.title}</h4>
        {task.storyPoints != null && (
          <span className="shrink-0 rounded bg-brand-50 px-1.5 py-0.5 text-xs font-semibold text-brand-700">
            {task.storyPoints} SP
          </span>
        )}
      </div>
      {task.description && (
        <p className="mt-1 text-xs text-slate-600 line-clamp-2">{task.description}</p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <span
          className={cn(
            "rounded px-1.5 py-0.5 font-medium",
            priorityClass[task.priority] ?? priorityClass.MEDIUM,
          )}
        >
          {task.priority}
        </span>
        {task.assignee ? (
          <span className="text-slate-600">@{task.assignee.name}</span>
        ) : (
          <span className="text-slate-400">Nieprzypisane</span>
        )}
      </div>
      {children}
    </article>
  );
}
