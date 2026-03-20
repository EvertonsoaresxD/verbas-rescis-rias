// auth.ts — agora usa Supabase Auth como backend
// Mantém a interface compatível com o App.tsx existente

export { type AppUser as AuthUser } from "./supabase";
export { signIn, signUp, signOut, getSession } from "./supabase";

// Funções legadas (mantidas para compatibilidade com componentes existentes)
export function isAuthenticated(): boolean {
  // Verificação síncrona leve — App.tsx usa getSession() async no useEffect
  return false; // getSession() é chamado no App.tsx via useEffect
}

export function getUser(): import("./supabase").AppUser | null {
  return null; // estado vem do React (useState + getSession)
}

export function clearAuth() {
  // Logout via Supabase
  import("./supabase").then(({ supabase }) => supabase.auth.signOut());
}

// apiFetch não é mais necessário — dados vão direto para Supabase
// mantido para compatibilidade com páginas que ainda o usem
export async function apiFetch(path: string, options: RequestInit = {}) {
  const res = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers as Record<string, string>) },
  });
  return res;
}
