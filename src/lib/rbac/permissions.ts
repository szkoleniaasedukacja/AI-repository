import { Role } from "@prisma/client";

/** Canonical permission strings — enforced on server, mirrored in UI helpers */
export const Permission = {
  MANAGE_SYSTEM: "manage_system",
  MANAGE_ALL_USERS: "manage_all_users",
  MANAGE_ORG_USERS: "manage_org_users",
  MANAGE_PROJECTS: "manage_projects",
  MANAGE_SPRINTS: "manage_sprints",
  MANAGE_ALL_TASKS: "manage_all_tasks",
  ASSIGN_TASKS: "assign_tasks",
  VIEW_ALL_PROJECTS: "view_all_projects",
  VIEW_ASSIGNED_TASKS: "view_assigned_tasks",
  UPDATE_OWN_TASK_STATUS: "update_own_task_status",
} as const;

export type Permission = (typeof Permission)[keyof typeof Permission];

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  SUPER_ADMIN: [
    Permission.MANAGE_SYSTEM,
    Permission.MANAGE_ALL_USERS,
    Permission.MANAGE_ORG_USERS,
    Permission.MANAGE_PROJECTS,
    Permission.MANAGE_SPRINTS,
    Permission.MANAGE_ALL_TASKS,
    Permission.ASSIGN_TASKS,
    Permission.VIEW_ALL_PROJECTS,
    Permission.VIEW_ASSIGNED_TASKS,
    Permission.UPDATE_OWN_TASK_STATUS,
  ],
  ADMIN: [
    Permission.MANAGE_ORG_USERS,
    Permission.MANAGE_PROJECTS,
    Permission.MANAGE_SPRINTS,
    Permission.MANAGE_ALL_TASKS,
    Permission.ASSIGN_TASKS,
    Permission.VIEW_ALL_PROJECTS,
    Permission.VIEW_ASSIGNED_TASKS,
    Permission.UPDATE_OWN_TASK_STATUS,
  ],
  MANAGER: [
    Permission.MANAGE_PROJECTS,
    Permission.MANAGE_SPRINTS,
    Permission.MANAGE_ALL_TASKS,
    Permission.ASSIGN_TASKS,
    Permission.VIEW_ALL_PROJECTS,
    Permission.VIEW_ASSIGNED_TASKS,
    Permission.UPDATE_OWN_TASK_STATUS,
  ],
  USER: [
    Permission.VIEW_ASSIGNED_TASKS,
    Permission.UPDATE_OWN_TASK_STATUS,
  ],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function requirePermission(role: Role, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new ForbiddenError(
      `Role ${role} is not allowed to perform: ${permission}`,
    );
  }
}

export class ForbiddenError extends Error {
  readonly status = 403;
  constructor(message: string) {
    super(message);
    this.name = "ForbiddenError";
  }
}

export class UnauthorizedError extends Error {
  readonly status = 401;
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export function roleLabel(role: Role): string {
  const labels: Record<Role, string> = {
    SUPER_ADMIN: "Super Admin",
    ADMIN: "Administrator",
    MANAGER: "Manager",
    USER: "Użytkownik",
  };
  return labels[role];
}

export function roleBadgeClass(role: Role): string {
  const map: Record<Role, string> = {
    SUPER_ADMIN: "bg-violet-100 text-violet-800 border-violet-200",
    ADMIN: "bg-blue-100 text-blue-800 border-blue-200",
    MANAGER: "bg-emerald-100 text-emerald-800 border-emerald-200",
    USER: "bg-slate-100 text-slate-700 border-slate-200",
  };
  return map[role];
}

/** Roles an actor may assign when creating/updating users */
export function assignableRoles(actorRole: Role): Role[] {
  if (actorRole === "SUPER_ADMIN") {
    return ["SUPER_ADMIN", "ADMIN", "MANAGER", "USER"];
  }
  if (actorRole === "ADMIN") {
    return ["MANAGER", "USER"];
  }
  return [];
}

export function canManageUser(actorRole: Role, targetRole: Role): boolean {
  if (actorRole === "SUPER_ADMIN") return true;
  if (actorRole === "ADMIN") {
    return targetRole === "MANAGER" || targetRole === "USER";
  }
  return false;
}
