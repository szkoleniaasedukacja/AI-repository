"use client";

import { logoutAction } from "@/lib/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="secondary"
      className="w-full"
      loading={pending}
      onClick={() =>
        startTransition(async () => {
          await logoutAction();
          router.push("/login");
          router.refresh();
        })
      }
    >
      Wyloguj
    </Button>
  );
}
