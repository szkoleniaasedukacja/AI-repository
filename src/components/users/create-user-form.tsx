"use client";

import { useActionState } from "react";
import { createUserAction } from "@/lib/actions/auth-actions";
import { Role } from "@prisma/client";
import { roleLabel } from "@/lib/rbac";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateUserForm({ roles }: { roles: Role[] }) {
  const [state, action, pending] = useActionState(createUserAction, null);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nowy użytkownik</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={action} className="grid gap-3 sm:grid-cols-2">
          {state && !state.success && (
            <p role="alert" className="sm:col-span-2 text-sm text-red-600">
              {state.error}
            </p>
          )}
          {state?.success && (
            <p className="sm:col-span-2 text-sm text-emerald-700">
              Użytkownik utworzony.
            </p>
          )}
          <div>
            <Label htmlFor="new-email">Email</Label>
            <Input id="new-email" name="email" type="email" required />
          </div>
          <div>
            <Label htmlFor="new-name">Imię i nazwisko</Label>
            <Input id="new-name" name="name" required minLength={2} />
          </div>
          <div>
            <Label htmlFor="new-password">Hasło</Label>
            <Input id="new-password" name="password" type="password" required minLength={6} />
          </div>
          <div>
            <Label htmlFor="new-role">Rola</Label>
            <select
              id="new-role"
              name="role"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              defaultValue={roles[roles.length - 1] ?? "USER"}
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {roleLabel(r)}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" loading={pending} className="sm:col-span-2 w-fit">
            Utwórz konto
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
