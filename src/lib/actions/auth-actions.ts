"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import {
  createSessionToken,
  setSessionCookie,
  clearSessionCookie,
  requireSessionUser,
} from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation/schemas";
import {
  requirePermission,
  Permission,
  assignableRoles,
  canManageUser,
  ForbiddenError,
} from "@/lib/rbac";
import {
  createUserSchema,
  updateUserSchema,
} from "@/lib/validation/schemas";
import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";

export type ActionResult<T = void> =
  | { success: true; data?: T }
  | { success: false; error: string; fieldErrors?: Record<string, string> };

export async function loginAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult<{ redirect: string }>> {
  const raw = {
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString() ?? "form";
      fieldErrors[key] = issue.message;
    }
    return { success: false, error: "Popraw błędy w formularzu", fieldErrors };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });

  if (!user) {
    return {
      success: false,
      error: "Nieprawidłowy email lub hasło",
      fieldErrors: { email: "Sprawdź dane logowania" },
    };
  }

  const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!valid) {
    return {
      success: false,
      error: "Nieprawidłowy email lub hasło",
      fieldErrors: { password: "Sprawdź dane logowania" },
    };
  }

  const token = await createSessionToken({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
  await setSessionCookie(token);

  return { success: true, data: { redirect: "/dashboard" } };
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
}

export async function listUsersAction(): Promise<
  ActionResult<
    { id: string; email: string; name: string; role: Role; createdAt: Date }[]
  >
> {
  try {
    const session = await requireSessionUser();
    requirePermission(session.role, Permission.MANAGE_ORG_USERS);

    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    if (session.role === "ADMIN") {
      return {
        success: true,
        data: users.filter((u) => u.role !== "SUPER_ADMIN"),
      };
    }

    return { success: true, data: users };
  } catch (e) {
    return { success: false, error: actionErr(e) };
  }
}

export async function createUserAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const session = await requireSessionUser();
    requirePermission(session.role, Permission.MANAGE_ORG_USERS);

    const parsed = createUserSchema.safeParse({
      email: String(formData.get("email") ?? "").trim().toLowerCase(),
      name: String(formData.get("name") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      role: String(formData.get("role") ?? "USER"),
    });

    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Błąd" };
    }

    if (!assignableRoles(session.role).includes(parsed.data.role)) {
      throw new ForbiddenError("Nie możesz nadać tej roli");
    }

    const existing = await prisma.user.findUnique({
      where: { email: parsed.data.email },
    });
    if (existing) {
      return { success: false, error: "Użytkownik z tym emailem już istnieje" };
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    await prisma.user.create({
      data: {
        email: parsed.data.email,
        name: parsed.data.name,
        role: parsed.data.role,
        passwordHash,
      },
    });

    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (e) {
    return { success: false, error: actionErr(e) };
  }
}

export async function updateUserAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const session = await requireSessionUser();
    requirePermission(session.role, Permission.MANAGE_ORG_USERS);

    const parsed = updateUserSchema.safeParse({
      id: String(formData.get("id") ?? ""),
      name: formData.get("name") ? String(formData.get("name")) : undefined,
      role: formData.get("role") ? String(formData.get("role")) : undefined,
      password: formData.get("password")
        ? String(formData.get("password"))
        : undefined,
    });

    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Błąd" };
    }

    const target = await prisma.user.findUnique({
      where: { id: parsed.data.id },
    });
    if (!target) return { success: false, error: "Użytkownik nie istnieje" };

    if (!canManageUser(session.role, target.role)) {
      throw new ForbiddenError("Brak uprawnień do edycji tego użytkownika");
    }

    if (parsed.data.role && !assignableRoles(session.role).includes(parsed.data.role)) {
      throw new ForbiddenError("Nie możesz nadać tej roli");
    }

    const data: { name?: string; role?: Role; passwordHash?: string } = {};
    if (parsed.data.name) data.name = parsed.data.name;
    if (parsed.data.role) data.role = parsed.data.role;
    if (parsed.data.password && parsed.data.password.length >= 6) {
      data.passwordHash = await bcrypt.hash(parsed.data.password, 10);
    }

    await prisma.user.update({ where: { id: parsed.data.id }, data });

    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (e) {
    return { success: false, error: actionErr(e) };
  }
}

export async function getSystemSettingsAction(): Promise<
  ActionResult<{ maintenanceMode: boolean; orgName: string }>
> {
  try {
    const session = await requireSessionUser();
    requirePermission(session.role, Permission.MANAGE_SYSTEM);

    const rows = await prisma.systemSetting.findMany();
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return {
      success: true,
      data: {
        maintenanceMode: map.maintenance_mode === "true",
        orgName: map.org_name ?? "Organizacja",
      },
    };
  } catch (e) {
    return { success: false, error: actionErr(e) };
  }
}

export async function updateSystemSettingsAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const session = await requireSessionUser();
    requirePermission(session.role, Permission.MANAGE_SYSTEM);

    const orgName = String(formData.get("orgName") ?? "").trim();
    const maintenanceMode = formData.get("maintenanceMode") === "on";

    await prisma.systemSetting.upsert({
      where: { key: "org_name" },
      create: { key: "org_name", value: orgName || "Organizacja" },
      update: { value: orgName || "Organizacja" },
    });
    await prisma.systemSetting.upsert({
      where: { key: "maintenance_mode" },
      create: { key: "maintenance_mode", value: String(maintenanceMode) },
      update: { value: String(maintenanceMode) },
    });

    revalidatePath("/dashboard/system");
    return { success: true };
  } catch (e) {
    return { success: false, error: actionErr(e) };
  }
}

function actionErr(e: unknown): string {
  if (e instanceof ForbiddenError) return e.message;
  if (e instanceof Error) return e.message;
  return "Operacja nie powiodła się";
}
