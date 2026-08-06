"use client";

import { Role } from "@prisma/client";
import { RoleBadge } from "@/components/auth/role-badge";
import { canManageUser } from "@/lib/rbac";
import { updateUserAction } from "@/lib/actions/auth-actions";
import { roleLabel } from "@/lib/rbac";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type UserRow = {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: Date;
};

export function UsersTable({
  users,
  actorRole,
  roles,
}: {
  users: UserRow[];
  actorRole: Role;
  roles: Role[];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-slate-100 bg-slate-50">
          <tr>
            <th className="px-4 py-3 font-medium">Użytkownik</th>
            <th className="px-4 py-3 font-medium">Rola</th>
            <th className="px-4 py-3 font-medium">Akcje</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <UserRowEditor
              key={user.id}
              user={user}
              canEdit={canManageUser(actorRole, user.role)}
              roles={roles}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UserRowEditor({
  user,
  canEdit,
  roles,
}: {
  user: UserRow;
  canEdit: boolean;
  roles: Role[];
}) {
  const [state, action, pending] = useActionState(updateUserAction, null);

  if (!canEdit) {
    return (
      <tr className="border-b border-slate-50">
        <td className="px-4 py-3">
          <div className="font-medium">{user.name}</div>
          <div className="text-xs text-slate-500">{user.email}</div>
        </td>
        <td className="px-4 py-3">
          <RoleBadge role={user.role} />
        </td>
        <td className="px-4 py-3 text-slate-400 text-xs">Brak uprawnień</td>
      </tr>
    );
  }

  return (
    <tr className="border-b border-slate-50 align-top">
      <td className="px-4 py-3">
        <div className="font-medium">{user.name}</div>
        <div className="text-xs text-slate-500">{user.email}</div>
      </td>
      <td className="px-4 py-3">
        <RoleBadge role={user.role} />
      </td>
      <td className="px-4 py-3">
        <form action={action} className="grid max-w-sm gap-2">
          <input type="hidden" name="id" value={user.id} />
          {state && !state.success && (
            <p className="text-xs text-red-600">{state.error}</p>
          )}
          {state?.success && (
            <p className="text-xs text-emerald-700">Zapisano.</p>
          )}
          <div>
            <Label htmlFor={`name-${user.id}`}>Imię</Label>
            <Input
              id={`name-${user.id}`}
              name="name"
              defaultValue={user.name}
              required
            />
          </div>
          <div>
            <Label htmlFor={`role-${user.id}`}>Rola</Label>
            <select
              id={`role-${user.id}`}
              name="role"
              defaultValue={user.role}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {roleLabel(r)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor={`pass-${user.id}`}>Nowe hasło (opcjonalnie)</Label>
            <Input
              id={`pass-${user.id}`}
              name="password"
              type="password"
              minLength={6}
              placeholder="Pozostaw puste, aby nie zmieniać"
            />
          </div>
          <Button type="submit" variant="secondary" loading={pending} className="w-fit">
            Zapisz zmiany
          </Button>
        </form>
      </td>
    </tr>
  );
}
