import { Role } from "@prisma/client";
import { hasPermission, Permission } from "@/lib/rbac";

export function getNavItems(role: Role) {
  const items: { href: string; label: string; description: string }[] = [
    {
      href: "/dashboard",
      label: "Projekty",
      description: "Lista projektów i backlog",
    },
  ];

  if (hasPermission(role, Permission.MANAGE_ORG_USERS)) {
    items.push({
      href: "/dashboard/users",
      label: "Użytkownicy",
      description: "Konta i role w organizacji",
    });
  }

  if (hasPermission(role, Permission.MANAGE_SYSTEM)) {
    items.push({
      href: "/dashboard/system",
      label: "System",
      description: "Ustawienia zarezerwowane dla super-admina",
    });
  }

  return items;
}

export function roleCapabilitySummary(role: Role): string {
  const map: Record<Role, string> = {
    SUPER_ADMIN:
      "Pełny dostęp: użytkownicy, role, projekty, sprinty, zadania oraz ustawienia systemowe.",
    ADMIN:
      "Zarządzanie użytkownikami (bez super-adminów), projektami i sprintami w organizacji.",
    MANAGER:
      "Zarządzanie projektami, sprintami i zadaniami oraz przypisywanie pracy zespołowi.",
    USER: "Widok przypisanych zadań i aktualizacja statusu własnej pracy w sprincie.",
  };
  return map[role];
}
