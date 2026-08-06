import { getSessionUser } from "@/lib/auth/session";
import { listProjectsAction } from "@/lib/actions/project-actions";
import { hasPermission, Permission } from "@/lib/rbac";
import { CreateProjectForm } from "@/components/projects/create-project-form";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderKanban } from "lucide-react";

export default async function DashboardPage() {
  const user = await getSessionUser();
  const result = await listProjectsAction();

  if (!result.success) {
    return (
      <div role="alert" className="text-red-600">
        {result.error}
      </div>
    );
  }

  const canCreate = user && hasPermission(user.role, Permission.MANAGE_PROJECTS);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Projekty</h1>
        <p className="mt-1 text-slate-600">
          {user?.role === "USER"
            ? "Projekty, w których masz przypisane zadania."
            : "Wybierz projekt, aby zarządzać backlogiem i sprintem."}
        </p>
      </div>

      {canCreate && <CreateProjectForm />}

      <div className="grid gap-4 sm:grid-cols-2">
        {result.data?.length === 0 && (
          <p className="text-slate-600">Brak projektów do wyświetlenia.</p>
        )}
        {result.data?.map((project) => (
          <Link key={project.id} href={`/dashboard/projects/${project.id}`}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardHeader>
                <div className="flex items-start gap-3">
                  <FolderKanban
                    className="mt-0.5 h-5 w-5 text-brand-600"
                    aria-hidden
                  />
                  <div>
                    <CardTitle>{project.name}</CardTitle>
                    {project.description && (
                      <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                        {project.description}
                      </p>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <dl className="flex gap-4 text-sm text-slate-600">
                  <div>
                    <dt className="sr-only">Zadania</dt>
                    <dd>{project._count.tasks} zadań</dd>
                  </div>
                  <div>
                    <dt className="sr-only">Sprinty</dt>
                    <dd>{project._count.sprints} sprintów</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
