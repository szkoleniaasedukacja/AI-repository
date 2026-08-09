"use client";

import { useActionState } from "react";
import { createProjectAction } from "@/lib/actions/project-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function CreateProjectForm() {
  const router = useRouter();
  const [state, action, pending] = useActionState(createProjectAction, null);

  useEffect(() => {
    if (state?.success && state.data?.id) {
      router.push(`/dashboard/projects/${state.data.id}`);
    }
  }, [state, router]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nowy projekt</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          {state && !state.success && (
            <div
              role="alert"
              className="sm:col-span-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            >
              {state.error}
            </div>
          )}
          <div>
            <Label htmlFor="project-name">Nazwa</Label>
            <Input id="project-name" name="name" required minLength={2} />
          </div>
          <div>
            <Label htmlFor="project-desc">Opis (opcjonalnie)</Label>
            <Input id="project-desc" name="description" />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" loading={pending}>
              Utwórz projekt
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
