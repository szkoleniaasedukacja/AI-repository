import { getSystemSettingsAction } from "@/lib/actions/auth-actions";
import { getSessionUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { hasPermission, Permission } from "@/lib/rbac";
import { SystemSettingsForm } from "@/components/system/system-settings-form";

export default async function SystemPage() {
  const session = await getSessionUser();
  if (!session || !hasPermission(session.role, Permission.MANAGE_SYSTEM)) {
    redirect("/dashboard");
  }

  const settings = await getSystemSettingsAction();
  if (!settings.success || !settings.data) {
    return <p className="text-red-600">{settings.error}</p>;
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-violet-900">Ustawienia systemowe</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ten widok jest dostępny wyłącznie dla roli{" "}
          <strong>Super Admin</strong>. Administratorzy organizacji nie mają tutaj
          dostępu.
        </p>
      </div>
      <SystemSettingsForm initial={settings.data} />
    </div>
  );
}
