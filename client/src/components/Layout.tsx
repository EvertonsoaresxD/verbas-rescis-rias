import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { useGame } from "@/lib/gameContext";
import { getLevelInfo, getNextLevel } from "@/lib/calculations";
import { type AppUser as AuthUser } from "@/lib/supabase";
import LevelUpModal from "./LevelUpModal";
import BadgeToast from "./BadgeToast";
import { DatallyIcon, DatallyLogoFull } from "./DatallyLogo";
import {
  Home, Calculator, Trophy, BookOpen, BarChart2, Award, History, Menu, X,
  GraduationCap, CalendarDays, Gamepad2, BookMarked, Table2, FileText, LogOut, User
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PerplexityAttribution } from "./PerplexityAttribution";

const navGroups = [
  {
    label: "Principal",
    items: [
      { href: "/", label: "Início", icon: Home },
      { href: "/calculadora", label: "Calculadora", icon: Calculator },
      { href: "/desafios", label: "Desafios", icon: Trophy },
    ],
  },
  {
    label: "Ferramentas do Semestre",
    items: [
      { href: "/cola", label: "Cola do Semestre", icon: BookMarked },
      { href: "/tabelas", label: "Tabelas Rápidas", icon: Table2 },
      { href: "/pecas", label: "Modelos de Peças", icon: FileText },
      { href: "/biblioteca", label: "Biblioteca CLT", icon: BookOpen },
      { href: "/cronograma", label: "Cronograma", icon: CalendarDays },
      { href: "/game-semestre", label: "Game Semestre", icon: Gamepad2 },
    ],
  },
  {
    label: "Minha Conta",
    items: [
      { href: "/progresso", label: "Meu Progresso", icon: BarChart2 },
      { href: "/conquistas", label: "Conquistas", icon: Award },
      { href: "/historico", label: "Histórico", icon: History },
      { href: "/tutorial", label: "Tutorial", icon: GraduationCap },
    ],
  },
];

// flat list for backward compat
const navItems = navGroups.flatMap(g => g.items);

function XPBar({ xp }: { xp: number }) {
  const level = getLevelInfo(xp);
  const next = getNextLevel(xp);
  const progress = next
    ? ((xp - level.minXp) / (next.minXp - level.minXp)) * 100
    : 100;

  return (
    <div className="px-4 py-3 border-b border-border">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-base">{level.emoji}</span>
        <span className="text-sm font-semibold text-foreground">{level.name}</span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full xp-bar-fill rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-xs text-muted-foreground">{xp} XP</span>
        {next && <span className="text-xs text-muted-foreground">{next.minXp} XP</span>}
      </div>
    </div>
  );
}

interface LayoutProps {
  children: ReactNode;
  user?: AuthUser | null;
  onLogout?: () => void;
}

export default function Layout({ children, user, onLogout }: LayoutProps) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { state, levelUp, clearLevelUp, newBadge, clearNewBadge } = useGame();

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-border bg-card">
        {/* Logo Datally */}
        <div className="flex flex-col gap-1 px-4 py-3 border-b border-border">
          <DatallyLogoFull height={26} />
          <div className="text-[10px] text-muted-foreground font-medium pl-0.5 tracking-wide">
            Verbas Rescisórias — FACCAT 2026
          </div>
        </div>

        {/* XP Bar */}
        <XPBar xp={state.xp} />

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-2">
          {navGroups.map(group => (
            <div key={group.label} className="mb-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-5 py-1.5">
                {group.label}
              </p>
              {group.items.map(item => {
                const Icon = item.icon;
                const active = location === item.href;
                return (
                  <Link key={item.href} href={item.href}>
                    <a className={cn(
                      "flex items-center gap-3 mx-2 px-3 py-2 rounded-md text-sm transition-colors cursor-pointer",
                      active
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}>
                      <Icon className="w-4 h-4 shrink-0" />
                      {item.label}
                    </a>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Stats Footer */}
        <div className="p-4 border-t border-border">
          <div className="grid grid-cols-3 gap-2 text-center mb-3">
            <div>
              <div className="text-sm font-bold text-foreground">{state.casesCompleted}</div>
              <div className="text-xs text-muted-foreground">Casos</div>
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">{state.badges.length}</div>
              <div className="text-xs text-muted-foreground">Badges</div>
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">{state.streakDays}🔥</div>
              <div className="text-xs text-muted-foreground">Streak</div>
            </div>
          </div>

          {/* User info + Logout */}
          {user && (
            <div className="flex items-center gap-2 mt-2 mb-2 p-2 rounded-md bg-muted/50">
              <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <User className="w-3.5 h-3.5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-foreground truncate">{user.name}</div>
                <div className="text-[10px] text-muted-foreground truncate">{user.email}</div>
              </div>
              <button
                onClick={onLogout}
                title="Sair"
                className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-destructive/10 hover:text-destructive transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <PerplexityAttribution />
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-card border-r border-border flex flex-col">
            <div className="flex items-center justify-between px-4 py-4 border-b border-border">
              <div className="flex items-center gap-2">
                <DatallyIcon size={28} />
                <div>
                  <div className="font-bold text-sm leading-tight">datally analytics</div>
                  <div className="text-[10px] text-muted-foreground leading-tight">Verbas Rescisórias</div>
                </div>
              </div>
              <button onClick={() => setMobileOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-muted">
                <X className="w-4 h-4" />
              </button>
            </div>
            <XPBar xp={state.xp} />
            <nav className="flex-1 overflow-y-auto py-2">
              {navGroups.map(group => (
                <div key={group.label} className="mb-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-5 py-1.5">
                    {group.label}
                  </p>
                  {group.items.map(item => {
                    const Icon = item.icon;
                    const active = location === item.href;
                    return (
                      <Link key={item.href} href={item.href}>
                        <a onClick={() => setMobileOpen(false)} className={cn(
                          "flex items-center gap-3 mx-2 px-3 py-2 rounded-md text-sm transition-colors cursor-pointer",
                          active
                            ? "bg-primary/10 text-primary font-medium"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}>
                          <Icon className="w-4 h-4 shrink-0" />
                          {item.label}
                        </a>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-card sticky top-0 z-10">
          <button onClick={() => setMobileOpen(true)}
            className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-muted">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <DatallyIcon size={24} />
            <span className="font-bold text-sm" style={{ background: "linear-gradient(90deg,#2ec4b6,#2b7be0)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>datally analytics</span>
          </div>
          <div className="text-sm font-medium text-muted-foreground">{state.xp} XP</div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Modals */}
      {levelUp && <LevelUpModal event={levelUp} onClose={clearLevelUp} />}
      {newBadge && <BadgeToast badge={newBadge} onClose={clearNewBadge} />}
    </div>
  );
}
