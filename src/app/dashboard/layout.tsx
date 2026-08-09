import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { RoleBadge } from "@/components/auth/role-badge";
import { getNavItems, roleCapabilitySummary } from "@/lib/navigation";
import { LogoutButton } from "@/components/auth/logout-button";
import { LayoutDashboard } from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const nav = getNavItems(user.role);

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex min-h-screen flex-col border-b border-slate-200 bg-white md:w-64 md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
          <LayoutDashboard className="h-6 w-6 text-brand-600" aria-hidden />
          <span className="font-semibold text-slate-900">Scrum Board</span>
        </div>
        <nav className="p-3" aria-label="Główne menu">
          <ul className="space-y-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto border-t border-slate-100 p-4">
          <p className="text-sm font-medium text-slate-900">{user.name}</p>
          <p className="truncate text-xs text-slate-500">{user.email}</p>
          <div className="mt-2">
            <RoleBadge role={user.role} />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            {roleCapabilitySummary(user.role)}
          </p>
          <div className="mt-4">
            <LogoutButton />
          </div>
        </div>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="border-b border-slate-200 bg-white px-6 py-4 md:hidden">
          <RoleBadge role={user.role} />
        </header>
        <div className="flex-1 p-4 md:p-8">{children}</div>
      </div>
    </div>
  );
}
