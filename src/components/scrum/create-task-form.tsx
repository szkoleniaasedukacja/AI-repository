"use client";

import { useActionState } from "react";
import { createTaskAction } from "@/lib/actions/task-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateTaskForm({
  projectId,
  sprintId,
  assignableUsers,
  canAssign,
}: {
  projectId: string;
  sprintId: string | null;
  assignableUsers: { id: string; name: string; email: string }[];
  canAssign: boolean;
}) {
  const [state, action, pending] = useActionState(createTaskAction, null);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nowe zadanie (user story)</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={action} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input type="hidden" name="projectId" value={projectId} />
          {sprintId && <input type="hidden" name="sprintId" value={sprintId} />}
          {state && !state.success && (
            <p role="alert" className="sm:col-span-2 lg:col-span-3 text-sm text-red-600">
              {state.error}
            </p>
          )}
          {state?.success && (
            <p className="sm:col-span-2 lg:col-span-3 text-sm text-emerald-700">
              Zadanie utworzone.
            </p>
          )}
          <div className="sm:col-span-2">
            <Label htmlFor="task-title">Tytuł</Label>
            <Input id="task-title" name="title" required minLength={2} />
          </div>
          <div>
            <Label htmlFor="storyPoints">Story points</Label>
            <Input id="storyPoints" name="storyPoints" type="number" min={0} max={100} />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <Label htmlFor="task-desc">Opis</Label>
            <Input id="task-desc" name="description" />
          </div>
          <div>
            <Label htmlFor="priority">Priorytet</Label>
            <select
              id="priority"
              name="priority"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              defaultValue="MEDIUM"
            >
              <option value="LOW">Niski</option>
              <option value="MEDIUM">Średni</option>
              <option value="HIGH">Wysoki</option>
            </select>
          </div>
          {canAssign && (
            <div>
              <Label htmlFor="assigneeId">Przypisz do</Label>
              <select
                id="assigneeId"
                name="assigneeId"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                defaultValue=""
              >
                <option value="">—</option>
                {assignableUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="inSprint" value="true" />
            Od razu w backlogu sprintu
          </label>
          <div className="flex items-end">
            <Button type="submit" loading={pending}>
              Dodaj zadanie
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
