# Scrum Board — RBAC + planowanie Scrum

Aplikacja webowa **Next.js (App Router)** z panelem logowania, panelem Scrum (backlog produktu, backlog sprintu, tablica Kanban) oraz **wymuszonym na backendzie** systemem ról: `SUPER_ADMIN`, `ADMIN`, `MANAGER`, `USER`.

## Wybór stacku (uzasadnienie)

| Warstwa | Technologia | Dlaczego |
|--------|-------------|----------|
| Framework | **Next.js 15** (React, App Router) | Jedna codebase na UI + Server Actions/API, dobra ergonomia w Cursor |
| Baza | **SQLite + Prisma** | Zero zewnętrznej infrastruktury, szybki start; łatwa migracja na PostgreSQL |
| Auth | **JWT w httpOnly cookie** (`jose`) + **bcrypt** | Lekka sesja bez ciężkiego stacku; jawna kontrola tokena |
| Walidacja | **Zod** | Wspólne schematy dla formularzy i akcji serwerowych |
| UI | **Tailwind CSS** | Spójny design system, responsywność, stany focus (a11y) |
| RBAC | Moduł `src/lib/rbac` | Uprawnienia oddzielone od komponentów; `requirePermission` w Server Actions |

## Uruchomienie

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Aplikacja: [http://localhost:3000](http://localhost:3000)

## Konta demonstracyjne (hasło: `demo123`)

| Rola | Email |
|------|--------|
| Super Admin | `super@demo.pl` |
| Admin | `admin@demo.pl` |
| Manager | `manager@demo.pl` |
| User | `user@demo.pl` |

## Struktura katalogów

```
src/
  app/                 # Trasy App Router (login, dashboard, projekty)
  components/          # UI podzielone na auth, scrum, users, system
  lib/
    actions/           # Server Actions (auth, projekty, zadania)
    auth/              # Sesja JWT
    rbac/              # Uprawnienia i role
    db/                # Prisma client
    validation/        # Schematy Zod
prisma/
  schema.prisma
  seed.ts
```

## Uprawnienia (skrót)

- **Super Admin** — wszystko + `/dashboard/system`
- **Admin** — użytkownicy (bez edycji super-adminów), projekty, sprinty, zadania
- **Manager** — projekty, sprinty, zadania, przypisania (bez zarządzania kontami)
- **User** — tylko przypisane zadania i zmiana statusu własnej pracy

Uprawnienia są sprawdzane w **Server Actions** (`requirePermission`), nie tylko w UI.

## Zmienne środowiskowe

Skopiuj `.env` (lub ustaw):

- `DATABASE_URL` — domyślnie `file:./dev.db`
- `SESSION_SECRET` — min. 32 znaki (produkcja: silny sekret)
