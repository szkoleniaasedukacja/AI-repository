"use client";

import { useActionState, useTransition } from "react";
import { createSprintAction, setActiveSprintAction } from "@/lib/actions/project-actions";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Target } from "lucide-react";

type SprintInfo = {
  id: string;
  name: string;
  goal: string | null;
  startDate: Date;
  endDate: Date;
};

export function SprintPanel({
  projectId,
  activeSprint,
  sprints,
  canManage,
}: {
  projectId: string;
  activeSprint: SprintInfo | null;
  sprints: { id: string; name: string; isActive: boolean }[];
  canManage: boolean;
}) {
  const [state, formAction, pending] = useActionState(createSprintAction, null);
  const [switchPending, startSwitch] = useTransition();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Target className="h-5 w-5 text-emerald-600" aria-hidden />
          <CardTitle>Widok sprintu</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {activeSprint ? (
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-medium text-slate-700">Aktywny sprint</dt>
              <dd className="text-slate-900">{activeSprint.name}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-700">Czas trwania</dt>
              <dd className="text-slate-900">
                {formatDate(activeSprint.startDate)} — {formatDate(activeSprint.endDate)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-medium text-slate-700">Cel sprintu</dt>
              <dd className="text-slate-900">
                {activeSprint.goal || "—"}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-slate-600">Brak aktywnego sprintu.</p>
        )}

        {canManage && sprints.length > 1 && (
          <div>
            <Label htmlFor="switch-sprint">Przełącz aktywny sprint</Label>
            <select
              id="switch-sprint"
              className="mt-1 w-full max-w-md rounded-lg border border-slate-200 px-3 py-2 text-sm"
              defaultValue={sprints.find((s) => s.isActive)?.id ?? ""}
              disabled={switchPending}
              onChange={(e) => {
                const id = e.target.value;
                if (id) startSwitch(() => setActiveSprintAction(id));
              }}
            >
              {sprints.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} {s.isActive ? "(aktywny)" : ""}
                </option>
              ))}
            </select>
          </div>
        )}

        {canManage && (
          <details className="rounded-lg border border-slate-200 p-3">
            <summary className="cursor-pointer text-sm font-medium text-slate-800">
              Utwórz nowy sprint
            </summary>
            <form action={formAction} className="mt-4 grid gap-3 sm:grid-cols-2">
              <input type="hidden" name="projectId" value={projectId} />
              {state && !state.success && (
                <p role="alert" className="sm:col-span-2 text-sm text-red-600">
                  {state.error}
                </p>
              )}
              <div>
                <Label htmlFor="sprint-name">Nazwa</Label>
                <Input id="sprint-name" name="name" required />
              </div>
              <div>
                <Label htmlFor="sprint-goal">Cel sprintu</Label>
                <Input id="sprint-goal" name="goal" />
              </div>
              <div>
                <Label htmlFor="startDate">Start</Label>
                <Input id="startDate" name="startDate" type="date" required />
              </div>
              <div>
                <Label htmlFor="endDate">Koniec</Label>
                <Input id="endDate" name="endDate" type="date" required />
              </div>
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" name="isActive" className="rounded" />
                Ustaw jako aktywny sprint
              </label>
              <Button type="submit" loading={pending} className="sm:col-span-2 w-fit">
                Zapisz sprint
              </Button>
            </form>
          </details>
        )}
      </CardContent>
    </Card>
  );
}
