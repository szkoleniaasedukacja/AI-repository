"use client";

import { useActionState } from "react";
import { updateSystemSettingsAction } from "@/lib/actions/auth-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SystemSettingsForm({
  initial,
}: {
  initial: { maintenanceMode: boolean; orgName: string };
}) {
  const [state, action, pending] = useActionState(updateSystemSettingsAction, null);

  return (
    <Card className="border-violet-200">
      <CardHeader>
        <CardTitle>Konfiguracja globalna</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-4">
          {state && !state.success && (
            <p role="alert" className="text-sm text-red-600">
              {state.error}
            </p>
          )}
          {state?.success && (
            <p className="text-sm text-emerald-700">Ustawienia zapisane.</p>
          )}
          <div>
            <Label htmlFor="orgName">Nazwa organizacji</Label>
            <Input
              id="orgName"
              name="orgName"
              defaultValue={initial.orgName}
              required
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="maintenanceMode"
              defaultChecked={initial.maintenanceMode}
            />
            Tryb konserwacji (informacyjny przełącznik demo)
          </label>
          <Button type="submit" loading={pending}>
            Zapisz ustawienia
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
