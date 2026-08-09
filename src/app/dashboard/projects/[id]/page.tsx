import { getSessionUser } from "@/lib/auth/session";
import { getProjectBoardAction } from "@/lib/actions/project-actions";
import { notFound } from "next/navigation";
import { ScrumProjectView } from "@/components/scrum/scrum-project-view";
import { hasPermission, Permission } from "@/lib/rbac";

type Props = { params: Promise<{ id: string }> };

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const user = await getSessionUser();
  const board = await getProjectBoardAction(id);

  if (!board.success || !board.data) {
    if (board.error?.includes("nie istnieje")) notFound();
    return (
      <div role="alert" className="text-red-600">
        {board.error}
      </div>
    );
  }

  const permissions = {
    manageTasks: !!user && hasPermission(user.role, Permission.MANAGE_ALL_TASKS),
    manageSprints: !!user && hasPermission(user.role, Permission.MANAGE_SPRINTS),
    assignTasks: !!user && hasPermission(user.role, Permission.ASSIGN_TASKS),
    updateOwnStatus:
      !!user && hasPermission(user.role, Permission.UPDATE_OWN_TASK_STATUS),
  };

  return (
    <ScrumProjectView
      data={board.data}
      permissions={permissions}
      currentUserId={user?.id ?? ""}
    />
  );
}
