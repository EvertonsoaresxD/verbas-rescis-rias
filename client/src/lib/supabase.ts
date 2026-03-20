import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://lkevmmhuknjxinhpflmh.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxrZXZtbWh1a25qeGluaHBmbG1oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQwNDMwNDksImV4cCI6MjA4OTYxOTA0OX0.JDS04993Vwdd7FphYmpLut0NUJAu0YLyNLdApLG6_qw";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    // Usa memory storage para compatibilidade com iframes (preview Perplexity)
    // Em produção real, remover esta linha para usar localStorage
    storage: typeof window !== "undefined" && (() => {
      try { localStorage.setItem("_t","1"); localStorage.removeItem("_t"); return false; }
      catch { return true; }
    })() ? {
      getItem: (k: string) => memStore[k] ?? null,
      setItem: (k: string, v: string) => { memStore[k] = v; },
      removeItem: (k: string) => { delete memStore[k]; },
    } : undefined,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

const memStore: Record<string, string> = {};

// Tipos de usuário
export interface AppUser {
  id: string;
  email: string;
  name: string;
  institution: string;
  role: string;
}

// Perfil de jogo
export interface UserProfile {
  id: string;
  user_id: string;
  name: string;
  institution: string;
  role: string;
  level: number;
  xp: number;
  streak_days: number;
  last_access: string | null;
  cases_completed: number;
  total_calculations: number;
  correct_answers: number;
  badges: string[];
}

// ── AUTH ──────────────────────────────────────────────────────────────────────

export async function signIn(email: string, password: string): Promise<AppUser> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  const user = data.user!;
  return {
    id: user.id,
    email: user.email!,
    name: user.user_metadata?.name ?? email.split("@")[0],
    institution: user.user_metadata?.institution ?? "FACCAT",
    role: user.user_metadata?.role ?? "student",
  };
}

export async function signUp(
  email: string,
  password: string,
  name: string,
  institution?: string
): Promise<AppUser> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name, institution: institution ?? "FACCAT", role: "student" },
    },
  });
  if (error) throw new Error(error.message);
  const user = data.user!;
  return {
    id: user.id,
    email: user.email!,
    name,
    institution: institution ?? "FACCAT",
    role: "student",
  };
}

export async function signOut() {
  await supabase.auth.signOut();
}

export async function getSession(): Promise<AppUser | null> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return null;
  const user = data.session.user;
  return {
    id: user.id,
    email: user.email!,
    name: user.user_metadata?.name ?? user.email!.split("@")[0],
    institution: user.user_metadata?.institution ?? "FACCAT",
    role: user.user_metadata?.role ?? "student",
  };
}

// ── PERFIL ────────────────────────────────────────────────────────────────────

export async function getProfile(userId: string): Promise<UserProfile | null> {
  const { data } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("user_id", userId)
    .single();
  return data ?? null;
}

export async function updateProfile(userId: string, updates: Partial<UserProfile>) {
  const { data, error } = await supabase
    .from("user_profiles")
    .update(updates)
    .eq("user_id", userId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

// ── CÁLCULOS ──────────────────────────────────────────────────────────────────

export interface CalcRecord {
  id?: string;
  user_id: string;
  date: string;
  case_title?: string;
  termination_type: string;
  salary: number;
  total_value: number;
  procedure_type: string;
  time_spent?: number;
  xp_earned: number;
  details?: Record<string, unknown>;
}

export async function saveCalculation(calc: CalcRecord) {
  const { data, error } = await supabase
    .from("calculations")
    .insert(calc)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function getCalculations(userId: string): Promise<CalcRecord[]> {
  const { data } = await supabase
    .from("calculations")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  return data ?? [];
}

export async function clearCalculations(userId: string) {
  await supabase.from("calculations").delete().eq("user_id", userId);
}
