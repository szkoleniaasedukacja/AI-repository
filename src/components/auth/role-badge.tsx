import { Role } from "@prisma/client";
import { roleBadgeClass, roleLabel } from "@/lib/rbac";
import { cn } from "@/lib/utils";

export function RoleBadge({ role, className }: { role: Role; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        roleBadgeClass(role),
        className,
      )}
    >
      {roleLabel(role)}
    </span>
  );
}
