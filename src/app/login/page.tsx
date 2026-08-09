import { LoginForm } from "@/components/auth/login-form";
import { LayoutDashboard } from "lucide-react";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="mb-8 flex flex-col items-center text-center">
        <div
          className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg"
          aria-hidden
        >
          <LayoutDashboard className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Scrum Board
        </h1>
        <p className="mt-2 max-w-sm text-slate-600">
          Planowanie sprintów z kontrolą dostępu opartą na rolach (RBAC).
        </p>
      </div>
      <LoginForm />
    </main>
  );
}
