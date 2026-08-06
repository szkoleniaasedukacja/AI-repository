import { listUsersAction } from "@/lib/actions/auth-actions";
import { getSessionUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { hasPermission, Permission, assignableRoles } from "@/lib/rbac";
import { UsersTable } from "@/components/users/users-table";
import { CreateUserForm } from "@/components/users/create-user-form";

export default async function UsersPage() {
  const session = await getSessionUser();
  if (!session || !hasPermission(session.role, Permission.MANAGE_ORG_USERS)) {
    redirect("/dashboard");
  }

  const result = await listUsersAction();
  if (!result.success) {
    return <p className="text-red-600">{result.error}</p>;
  }

  const roles = assignableRoles(session.role);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Użytkownicy</h1>
        <p className="mt-1 text-slate-600">
          {session.role === "SUPER_ADMIN"
            ? "Pełne zarządzanie kontami i rolami, w tym administratorami systemu."
            : "Zarządzanie kontami w organizacji (manager, użytkownik)."}
        </p>
      </div>
      <CreateUserForm roles={roles} />
      <UsersTable users={result.data ?? []} actorRole={session.role} roles={roles} />
    </div>
  );
}
