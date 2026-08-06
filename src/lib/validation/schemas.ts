import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email jest wymagany")
    .email("Podaj prawidłowy adres email"),
  password: z
    .string()
    .min(1, "Hasło jest wymagane")
    .min(6, "Hasło musi mieć co najmniej 6 znaków"),
});

export const createUserSchema = z.object({
  email: z.string().email("Nieprawidłowy email"),
  name: z.string().min(2, "Imię musi mieć co najmniej 2 znaki"),
  password: z.string().min(6, "Hasło min. 6 znaków"),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "MANAGER", "USER"]),
});

export const updateUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2).optional(),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "MANAGER", "USER"]).optional(),
  password: z.string().min(6).optional().or(z.literal("")),
});

export const projectSchema = z.object({
  name: z.string().min(2, "Nazwa projektu min. 2 znaki"),
  description: z.string().optional(),
});

export const sprintSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().min(2, "Nazwa sprintu min. 2 znaki"),
  goal: z.string().optional(),
  startDate: z.string().min(1, "Data rozpoczęcia jest wymagana"),
  endDate: z.string().min(1, "Data zakończenia jest wymagana"),
  isActive: z.boolean().optional(),
});

export const taskSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().min(2, "Tytuł min. 2 znaki"),
  description: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  storyPoints: z.coerce.number().int().min(0).max(100).optional().nullable(),
  sprintId: z.string().optional().nullable(),
  assigneeId: z.string().optional().nullable(),
  inSprint: z.boolean().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
});

export const taskUpdateSchema = taskSchema.partial().extend({
  id: z.string().min(1),
});

export const taskStatusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type TaskInput = z.infer<typeof taskSchema>;
