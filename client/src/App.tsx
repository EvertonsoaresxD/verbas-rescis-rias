import { useState, useEffect } from "react";
import { Router, Route, Switch, useLocation } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { GameProvider } from "@/lib/gameContext";
import { supabase, getSession, type AppUser } from "@/lib/supabase";

import Layout from "@/components/Layout";
import LoginPage from "@/pages/LoginPage";
import HomePage from "@/pages/HomePage";
import CalculatorPage from "@/pages/CalculatorPage";
import ChallengesPage from "@/pages/ChallengesPage";
import ChallengePage from "@/pages/ChallengePage";
import ProgressPage from "@/pages/ProgressPage";
import AchievementsPage from "@/pages/AchievementsPage";
import LibraryPage from "@/pages/LibraryPage";
import HistoryPage from "@/pages/HistoryPage";
import TutorialPage from "@/pages/TutorialPage";
import CronogramaPage from "@/pages/CronogramaPage";
import SemesterGamePage from "@/pages/SemesterGamePage";
import ColaPage from "@/pages/ColaPage";
import TabelasPage from "@/pages/TabelasPage";
import PecasPage from "@/pages/PecasPage";
import NotFound from "@/pages/not-found";

// AuthUser alias para compatibilidade de tipos no Layout
export type AuthUser = AppUser;

// ── Guard de autenticação ────────────────────────────────────────────
function AuthGuard({ children, loggedIn }: { children: React.ReactNode; loggedIn: boolean }) {
  const [, setLocation] = useLocation();
  useEffect(() => {
    if (!loggedIn) setLocation("/login");
  }, [loggedIn]);
  if (!loggedIn) return null;
  return <>{children}</>;
}

function App() {
  const [loggedIn, setLoggedIn] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Verificar sessão existente ao carregar
  useEffect(() => {
    getSession().then((user) => {
      if (user) {
        setCurrentUser(user);
        setLoggedIn(true);
      }
      setLoading(false);
    });

    // Escutar mudanças de auth (login/logout em outra aba, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          const u = session.user;
          setCurrentUser({
            id: u.id,
            email: u.email!,
            name: u.user_metadata?.name ?? u.email!.split("@")[0],
            institution: u.user_metadata?.institution ?? "FACCAT",
            role: u.user_metadata?.role ?? "student",
          });
          setLoggedIn(true);
        } else {
          setCurrentUser(null);
          setLoggedIn(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  function handleLogin(user: AppUser) {
    setCurrentUser(user);
    setLoggedIn(true);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setLoggedIn(false);
  }

  // Tela de loading inicial (verificar sessão)
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: "linear-gradient(135deg, #0a1628, #0d2340)" }}>
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto"
            style={{ borderColor: "#2ec4b6", borderTopColor: "transparent" }} />
          <p className="text-sm" style={{ color: "#4db6e4" }}>Carregando…</p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <GameProvider>
        <Router hook={useHashLocation}>
          <Switch>
            {/* Rota pública — Login */}
            <Route path="/login" component={() => (
              loggedIn
                ? (() => { window.location.hash = "/"; return null; })()
                : <LoginPage onLogin={handleLogin} />
            )} />

            {/* Rotas protegidas */}
            <Route path="/" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><HomePage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/calculadora" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><CalculatorPage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/desafios" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><ChallengesPage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/desafios/:id" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><ChallengePage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/progresso" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><ProgressPage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/conquistas" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><AchievementsPage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/biblioteca" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><LibraryPage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/historico" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><HistoryPage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/tutorial" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><TutorialPage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/cronograma" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><CronogramaPage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/game-semestre" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><SemesterGamePage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/cola" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><ColaPage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/tabelas" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><TabelasPage /></Layout>
              </AuthGuard>
            )} />
            <Route path="/pecas" component={() => (
              <AuthGuard loggedIn={loggedIn}>
                <Layout user={currentUser} onLogout={handleLogout}><PecasPage /></Layout>
              </AuthGuard>
            )} />
            <Route component={NotFound} />
          </Switch>
        </Router>
        <Toaster />
      </GameProvider>
    </QueryClientProvider>
  );
}

export default App;
