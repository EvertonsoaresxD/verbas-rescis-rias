import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import { loginSchema, registerSchema } from "@shared/schema";

const JWT_SECRET = process.env.JWT_SECRET || "verbas-rescisórias-jwt-secret-faccat-2026";
const SALT_ROUNDS = 12;

// ── Middleware de autenticação ───────────────────────────────────────
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Não autenticado" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    (req as any).userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ error: "Token inválido ou expirado" });
  }
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<void> {

  // ── Health check ─────────────────────────────────────────────────
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", version: "1.0.0", timestamp: new Date().toISOString() });
  });

  // ── REGISTRO ─────────────────────────────────────────────────────
  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.errors[0].message });
      }
      const { name, email, password, institution } = parsed.data;

      // Verificar e-mail duplicado
      const existing = await storage.getUserByEmail(email);
      if (existing) {
        return res.status(409).json({ error: "Este e-mail já está cadastrado" });
      }

      // Hash da senha
      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

      // Criar usuário
      const user = await storage.createUser({
        name,
        email,
        password: passwordHash,
        institution: institution || "FACCAT",
        role: "student",
      });

      // Criar perfil de jogo inicial
      await storage.createProfile({
        userId: user.id,
        name,
      });

      // Gerar JWT
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "30d" });

      return res.status(201).json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          institution: user.institution,
          role: user.role,
        },
      });
    } catch (err) {
      console.error("[register]", err);
      return res.status(500).json({ error: "Erro interno ao registrar" });
    }
  });

  // ── LOGIN ─────────────────────────────────────────────────────────
  app.post("/api/auth/login", async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.errors[0].message });
      }
      const { email, password } = parsed.data;

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "E-mail ou senha incorretos" });
      }

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return res.status(401).json({ error: "E-mail ou senha incorretos" });
      }

      await storage.updateLastLogin(user.id);

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "30d" });

      return res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          institution: user.institution,
          role: user.role,
        },
      });
    } catch (err) {
      console.error("[login]", err);
      return res.status(500).json({ error: "Erro interno ao fazer login" });
    }
  });

  // ── GET /me — retornar usuário atual ─────────────────────────────
  app.get("/api/auth/me", requireAuth, async (req, res) => {
    const userId = (req as any).userId;
    const user = await storage.getUserById(userId);
    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });
    const profile = await storage.getProfileByUserId(userId);
    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        institution: user.institution,
        role: user.role,
      },
      profile,
    });
  });

  // ── PERFIL DO JOGO ────────────────────────────────────────────────
  app.get("/api/profile", requireAuth, async (req, res) => {
    const userId = (req as any).userId;
    let profile = await storage.getProfileByUserId(userId);
    if (!profile) {
      const user = await storage.getUserById(userId);
      profile = await storage.createProfile({ userId, name: user?.name ?? "Advogado" });
    }
    return res.json(profile);
  });

  app.put("/api/profile", requireAuth, async (req, res) => {
    const userId = (req as any).userId;
    const updated = await storage.updateProfile(userId, req.body);
    if (!updated) return res.status(404).json({ error: "Perfil não encontrado" });
    return res.json(updated);
  });

  // ── CÁLCULOS ──────────────────────────────────────────────────────
  app.get("/api/calculations", requireAuth, async (req, res) => {
    const userId = (req as any).userId;
    const calcs = await storage.getCalculationsByUser(userId);
    return res.json(calcs);
  });

  app.post("/api/calculations", requireAuth, async (req, res) => {
    const userId = (req as any).userId;
    const calc = await storage.addCalculation({
      ...req.body,
      id: randomUUID(),
      userId,
    });
    return res.status(201).json(calc);
  });

  app.delete("/api/calculations", requireAuth, async (req, res) => {
    const userId = (req as any).userId;
    await storage.clearCalculations(userId);
    return res.json({ success: true });
  });
}
