import { randomUUID } from "crypto";
import {
  users, userProfiles, calculations,
  type User, type InsertUser,
  type UserProfile, type InsertUserProfile,
  type Calculation, type InsertCalculation,
} from "@shared/schema";

export interface IStorage {
  // Auth
  getUserById(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(data: InsertUser): Promise<User>;
  updateLastLogin(userId: string): Promise<void>;

  // Game Profile
  getProfileByUserId(userId: string): Promise<UserProfile | undefined>;
  createProfile(data: Omit<InsertUserProfile, "id">): Promise<UserProfile>;
  updateProfile(userId: string, data: Partial<UserProfile>): Promise<UserProfile | undefined>;

  // Calculations
  getCalculationsByUser(userId: string): Promise<Calculation[]>;
  addCalculation(data: InsertCalculation): Promise<Calculation>;
  clearCalculations(userId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private usersMap = new Map<string, User>();
  private profilesMap = new Map<string, UserProfile>(); // keyed by userId
  private calculationsMap = new Map<string, Calculation[]>(); // keyed by userId

  // ── Auth ──────────────────────────────────────────────────────────
  async getUserById(id: string) {
    return this.usersMap.get(id);
  }
  async getUserByEmail(email: string) {
    return Array.from(this.usersMap.values()).find(u => u.email === email.toLowerCase());
  }
  async createUser(data: InsertUser): Promise<User> {
    const user: User = {
      ...data,
      id: randomUUID(),
      email: data.email.toLowerCase(),
      createdAt: new Date(),
      lastLogin: null,
    };
    this.usersMap.set(user.id, user);
    return user;
  }
  async updateLastLogin(userId: string) {
    const u = this.usersMap.get(userId);
    if (u) this.usersMap.set(userId, { ...u, lastLogin: new Date() });
  }

  // ── Game Profile ──────────────────────────────────────────────────
  async getProfileByUserId(userId: string) {
    return this.profilesMap.get(userId);
  }
  async createProfile(data: Omit<InsertUserProfile, "id">): Promise<UserProfile> {
    const profile: UserProfile = {
      ...data,
      id: randomUUID(),
      badges: [],
      level: 1,
      xp: 0,
      streakDays: 0,
      casesCompleted: 0,
      totalCalculations: 0,
      correctAnswers: 0,
      lastAccess: null,
      name: data.name ?? "Advogado",
    };
    this.profilesMap.set(data.userId, profile);
    return profile;
  }
  async updateProfile(userId: string, data: Partial<UserProfile>) {
    const existing = this.profilesMap.get(userId);
    if (!existing) return undefined;
    const updated = { ...existing, ...data };
    this.profilesMap.set(userId, updated);
    return updated;
  }

  // ── Calculations ──────────────────────────────────────────────────
  async getCalculationsByUser(userId: string) {
    return this.calculationsMap.get(userId) ?? [];
  }
  async addCalculation(data: InsertCalculation): Promise<Calculation> {
    const calc: Calculation = { ...data };
    const arr = this.calculationsMap.get(data.userId) ?? [];
    arr.unshift(calc);
    this.calculationsMap.set(data.userId, arr.slice(0, 50)); // max 50 por user
    return calc;
  }
  async clearCalculations(userId: string) {
    this.calculationsMap.delete(userId);
  }
}

export const storage = new MemStorage();
