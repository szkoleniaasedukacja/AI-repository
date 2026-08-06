"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { loginAction } from "@/lib/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const initialState = null;

export function LoginForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  useEffect(() => {
    if (state?.success && state.data?.redirect) {
      router.push(state.data.redirect);
      router.refresh();
    }
  }, [state, router]);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Logowanie</CardTitle>
        <p className="mt-1 text-sm text-slate-600">
          Zaloguj się, aby wejść do panelu Scrum.
        </p>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4" noValidate>
          {state && !state.success && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            >
              {state.error}
            </div>
          )}

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              aria-invalid={!!state?.fieldErrors?.email}
              aria-describedby={state?.fieldErrors?.email ? "email-error" : undefined}
            />
            {state?.fieldErrors?.email && (
              <p id="email-error" className="mt-1 text-xs text-red-600">
                {state.fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="password">Hasło</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={6}
              aria-invalid={!!state?.fieldErrors?.password}
            />
            {state?.fieldErrors?.password && (
              <p className="mt-1 text-xs text-red-600">{state.fieldErrors.password}</p>
            )}
          </div>

          <Button type="submit" className="w-full" loading={pending}>
            Zaloguj się
          </Button>
        </form>

        <DemoAccounts />
      </CardContent>
    </Card>
  );
}

function DemoAccounts() {
  const accounts = [
    { role: "Super Admin", email: "super@demo.pl", password: "demo123" },
    { role: "Admin", email: "admin@demo.pl", password: "demo123" },
    { role: "Manager", email: "manager@demo.pl", password: "demo123" },
    { role: "User", email: "user@demo.pl", password: "demo123" },
  ];

  return (
    <div className="mt-6 rounded-lg bg-slate-50 p-4 text-sm">
      <p className="font-medium text-slate-800">Konta demonstracyjne</p>
      <ul className="mt-2 space-y-1 text-slate-600" aria-label="Lista kont demo">
        {accounts.map((a) => (
          <li key={a.email}>
            <span className="font-medium text-slate-700">{a.role}:</span>{" "}
            <code className="text-xs">{a.email}</code> /{" "}
            <code className="text-xs">{a.password}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}
