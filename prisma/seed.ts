import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("demo123", 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: "super@demo.pl" },
    update: {},
    create: {
      email: "super@demo.pl",
      name: "Super Admin",
      role: "SUPER_ADMIN",
      passwordHash,
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.pl" },
    update: {},
    create: {
      email: "admin@demo.pl",
      name: "Anna Admin",
      role: "ADMIN",
      passwordHash,
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: "manager@demo.pl" },
    update: {},
    create: {
      email: "manager@demo.pl",
      name: "Marek Manager",
      role: "MANAGER",
      passwordHash,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@demo.pl" },
    update: {},
    create: {
      email: "user@demo.pl",
      name: "Ula User",
      role: "USER",
      passwordHash,
    },
  });

  await prisma.systemSetting.upsert({
    where: { key: "org_name" },
    update: {},
    create: { key: "org_name", value: "Demo Org Scrum" },
  });
  await prisma.systemSetting.upsert({
    where: { key: "maintenance_mode" },
    update: {},
    create: { key: "maintenance_mode", value: "false" },
  });

  const project = await prisma.project.upsert({
    where: { id: "demo-project-1" },
    update: {},
    create: {
      id: "demo-project-1",
      name: "Portal Klienta",
      description:
        "Przykładowy projekt Scrum z backlogiem produktu i aktywnym sprintem.",
    },
  });

  const now = new Date();
  const sprintStart = new Date(now);
  sprintStart.setDate(now.getDate() - 3);
  const sprintEnd = new Date(now);
  sprintEnd.setDate(now.getDate() + 11);

  const sprint = await prisma.sprint.upsert({
    where: { id: "demo-sprint-1" },
    update: {},
    create: {
      id: "demo-sprint-1",
      projectId: project.id,
      name: "Sprint 12",
      goal: "Wdrożyć logowanie SSO i widok zamówień MVP",
      startDate: sprintStart,
      endDate: sprintEnd,
      isActive: true,
    },
  });

  const tasks = [
    {
      id: "demo-task-1",
      title: "Jako klient chcę zresetować hasło",
      description: "Flow resetu hasła z emailem i tokenem JWT",
      status: "IN_PROGRESS" as const,
      priority: "HIGH" as const,
      storyPoints: 5,
      inSprint: true,
      assigneeId: user.id,
    },
    {
      id: "demo-task-2",
      title: "Jako manager chcę widzieć listę zamówień",
      description: "Tabela z filtrowaniem po statusie",
      status: "TODO" as const,
      priority: "MEDIUM" as const,
      storyPoints: 8,
      inSprint: true,
      assigneeId: user.id,
    },
    {
      id: "demo-task-3",
      title: "Integracja SSO z IdP",
      description: "SAML/OIDC — faza discovery",
      status: "DONE" as const,
      priority: "HIGH" as const,
      storyPoints: 13,
      inSprint: true,
      assigneeId: manager.id,
    },
    {
      id: "demo-task-4",
      title: "Eksport raportu CSV",
      description: "Backlog produktu — planowane na kolejny sprint",
      status: "TODO" as const,
      priority: "LOW" as const,
      storyPoints: 3,
      inSprint: false,
      assigneeId: null,
    },
    {
      id: "demo-task-5",
      title: "Powiadomienia push",
      description: "Backlog produktu",
      status: "TODO" as const,
      priority: "MEDIUM" as const,
      storyPoints: 5,
      inSprint: false,
      assigneeId: null,
    },
  ];

  for (const t of tasks) {
    await prisma.task.upsert({
      where: { id: t.id },
      update: {},
      create: {
        ...t,
        projectId: project.id,
        sprintId: t.inSprint ? sprint.id : null,
        creatorId: manager.id,
      },
    });
  }

  console.log("Seed OK:", {
    users: [superAdmin.email, admin.email, manager.email, user.email],
    project: project.name,
    sprint: sprint.name,
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
