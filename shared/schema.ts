import { pgTable, text, integer, real, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABELA DE USUÁRIOS (autenticação) ===
export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(), // bcrypt hash
  role: text("role").notNull().default("student"), // student | admin
  institution: text("institution").default("FACCAT"),
  createdAt: timestamp("created_at").defaultNow(),
  lastLogin: timestamp("last_login"),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, lastLogin: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Schema de login (não precisa de todos os campos)
export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});
export type LoginInput = z.infer<typeof loginSchema>;

// Schema de registro
export const registerSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
  confirmPassword: z.string(),
  institution: z.string().optional(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Senhas não coincidem",
  path: ["confirmPassword"],
});
export type RegisterInput = z.infer<typeof registerSchema>;

// === PERFIL DE JOGO (por usuário) ===
export const userProfiles = pgTable("user_profiles", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().unique(), // FK → users.id
  name: text("name").notNull().default("Advogado"),
  level: integer("level").notNull().default(1),
  xp: integer("xp").notNull().default(0),
  streakDays: integer("streak_days").notNull().default(0),
  lastAccess: text("last_access"),
  casesCompleted: integer("cases_completed").notNull().default(0),
  totalCalculations: integer("total_calculations").notNull().default(0),
  correctAnswers: integer("correct_answers").notNull().default(0),
  badges: jsonb("badges").notNull().default([]),
});

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({ badges: true });
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;

// === HISTÓRICO DE CÁLCULOS ===
export const calculations = pgTable("calculations", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  date: text("date").notNull(),
  caseTitle: text("case_title"),
  terminationType: text("termination_type").notNull(),
  salary: real("salary").notNull(),
  totalValue: real("total_value").notNull(),
  procedureType: text("procedure_type").notNull(),
  timeSpent: integer("time_spent"),
  xpEarned: integer("xp_earned").notNull().default(0),
  details: jsonb("details"),
});

export const insertCalculationSchema = createInsertSchema(calculations);
export type InsertCalculation = z.infer<typeof insertCalculationSchema>;
export type Calculation = typeof calculations.$inferSelect;
