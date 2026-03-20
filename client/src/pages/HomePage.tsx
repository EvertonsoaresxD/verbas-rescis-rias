import { Link } from "wouter";
import { useGame } from "@/lib/gameContext";
import { getLevelInfo, getNextLevel, CHALLENGES, BADGES } from "@/lib/calculations";
import { motion } from "framer-motion";
import { Calculator, Trophy, BookOpen, GraduationCap, ArrowRight, Flame, Star, BookMarked, Table2, FileText, Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function HomePage() {
  const { state } = useGame();
  const level = getLevelInfo(state.xp);
  const next = getNextLevel(state.xp);
  const progress = next
    ? Math.round(((state.xp - level.minXp) / (next.minXp - level.minXp)) * 100)
    : 100;

  const accuracy = state.correctAnswers > 0
    ? Math.round((state.correctAnswers / Math.max(state.casesCompleted, 1)) * 100)
    : 0;

  const recentBadges = BADGES.filter(b => state.badges.some(ub => ub.id === b.id)).slice(-3);
  const featuredChallenge = CHALLENGES[0];

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Hero Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-xl overflow-hidden"
        style={{ background: "linear-gradient(135deg, hsl(221,82%,38%) 0%, hsl(262,60%,52%) 100%)" }}
      >
        <div className="p-6 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-white/70 text-sm mb-1">Bem-vindo de volta,</p>
              <h1 className="text-xl font-bold mb-1">{state.name}</h1>
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <span>{level.emoji}</span>
                <span>{level.name}</span>
                {state.streakDays > 1 && (
                  <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full text-xs">
                    <Flame className="w-3 h-3" /> {state.streakDays} dias
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{state.xp}</div>
              <div className="text-white/70 text-xs">XP total</div>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-xs text-white/70 mb-1">
              <span>Progresso para {next?.name || "Nível Máximo"}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                className="h-full bg-white rounded-full"
              />
            </div>
            {next && (
              <p className="text-xs text-white/60 mt-1">Faltam {next.minXp - state.xp} XP para {next.name}</p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Casos Resolvidos", value: state.casesCompleted, icon: "📂" },
          { label: "Badges", value: `${state.badges.length}/${BADGES.length}`, icon: "🏆" },
          { label: "Cálculos", value: state.totalCalculations, icon: "🧮" },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i + 0.1 }}
          >
            <Card>
              <CardContent className="p-3 text-center">
                <div className="text-xl mb-1">{s.icon}</div>
                <div className="text-lg font-bold text-foreground value-display">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Semester Tools — Destaque */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Ferramentas do Semestre</h2>
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">Cola</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { href: "/cola", label: "Cola do Semestre", desc: "18 aulas resumidas", icon: BookMarked, color: "text-primary", bg: "bg-primary/10" },
            { href: "/tabelas", label: "Tabelas Rápidas", desc: "Verbas, prazos, ritos", icon: Table2, color: "text-cyan-600", bg: "bg-cyan-500/10" },
            { href: "/pecas", label: "Modelos de Peças", desc: "RT, RO, Embargos...", icon: FileText, color: "text-violet-600", bg: "bg-violet-500/10" },
            { href: "/calculadora", label: "Calculadora", desc: "Verbas rescisórias", icon: Calculator, color: "text-blue-600", bg: "bg-blue-500/10" },
            { href: "/game-semestre", label: "Game Semestre", desc: "Quiz por aula", icon: Gamepad2, color: "text-emerald-600", bg: "bg-emerald-500/10" },
            { href: "/biblioteca", label: "Biblioteca CLT", desc: "Artigos explicados", icon: BookOpen, color: "text-amber-600", bg: "bg-amber-500/10" },
          ].map((item, i) => (
            <motion.div key={item.href} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
              <Link href={item.href}>
                <a>
                  <Card className="card-hover cursor-pointer h-full">
                    <CardContent className="p-3 flex flex-col items-center text-center gap-2">
                      <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center mt-1`}>
                        <item.icon className={`w-5 h-5 ${item.color}`} />
                      </div>
                      <div>
                        <p className="font-semibold text-xs text-foreground leading-tight">{item.label}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                      </div>
                    </CardContent>
                  </Card>
                </a>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Ações Rápidas</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link href="/calculadora">
            <a>
              <Card className="card-hover cursor-pointer border-primary/20 hover:border-primary/40">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Calculator className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-foreground">Nova Calculadora</p>
                    <p className="text-xs text-muted-foreground">Calcule verbas rescisórias</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </a>
          </Link>

          <Link href="/desafios">
            <a>
              <Card className="card-hover cursor-pointer border-purple-500/20 hover:border-purple-500/40">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5 text-purple-500" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-foreground">Desafios</p>
                    <p className="text-xs text-muted-foreground">{CHALLENGES.length} casos disponíveis</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </a>
          </Link>

          <Link href="/biblioteca">
            <a>
              <Card className="card-hover cursor-pointer">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-foreground">Biblioteca Jurídica</p>
                    <p className="text-xs text-muted-foreground">Artigos da CLT explicados</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </a>
          </Link>

          <Link href="/tutorial">
            <a>
              <Card className="card-hover cursor-pointer">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5 text-amber-500" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-foreground">Tutorial Interativo</p>
                    <p className="text-xs text-muted-foreground">Aprenda passo a passo</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </a>
          </Link>
        </div>
      </div>

      {/* Featured Challenge */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Caso em Destaque</h2>
        <Card className="border-purple-500/20 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-purple-500 to-pink-500" />
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-semibold text-purple-500 uppercase tracking-wide">
                    {featuredChallenge.subtitle}
                  </span>
                  <span className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">
                    {"⭐".repeat(featuredChallenge.difficulty)}
                  </span>
                </div>
                <h3 className="font-bold text-foreground mb-1">{featuredChallenge.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                  {featuredChallenge.description}
                </p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>⏱️ {featuredChallenge.timeMinutes} min</span>
                  <span>🏆 {featuredChallenge.xpReward} XP</span>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <Link href={`/desafios/${featuredChallenge.id}`}>
                <a>
                  <Button className="w-full sm:w-auto">
                    Iniciar Desafio
                  </Button>
                </a>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Badges */}
      {recentBadges.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Badges Recentes</h2>
          <div className="flex gap-3">
            {recentBadges.map(badge => (
              <Card key={badge.id} className="flex-1">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl mb-1">{badge.emoji}</div>
                  <p className="text-xs font-medium text-foreground">{badge.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
