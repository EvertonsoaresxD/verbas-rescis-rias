import { useGame } from "@/lib/gameContext";
import { getLevelInfo, getNextLevel, LEVELS, BADGES } from "@/lib/calculations";
import { motion } from "framer-motion";
import { BarChart2, Flame, Target, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function ProgressPage() {
  const { state } = useGame();
  const level = getLevelInfo(state.xp);
  const next = getNextLevel(state.xp);
  const progress = next
    ? Math.round(((state.xp - level.minXp) / (next.minXp - level.minXp)) * 100)
    : 100;

  const accuracy = state.casesCompleted > 0
    ? Math.round((state.correctAnswers / (state.casesCompleted * 2)) * 100)
    : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-primary" />
          Meu Progresso
        </h1>
      </div>

      {/* Level Card */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="overflow-hidden">
          <div className="h-1 xp-bar-fill" />
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="text-5xl">{level.emoji}</div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">Nível atual</p>
                <h2 className="text-xl font-bold" style={{ color: level.color }}>{level.name}</h2>
                <p className="text-sm text-muted-foreground">{state.xp} XP total</p>
              </div>
            </div>

            {next ? (
              <div>
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>{level.name}</span>
                  <span>{next.name}</span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full xp-bar-fill rounded-full"
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-muted-foreground">{state.xp - level.minXp} XP ganhos</span>
                  <span className="text-xs text-muted-foreground">{next.minXp - state.xp} XP restantes</span>
                </div>
              </div>
            ) : (
              <div className="bg-yellow-100 dark:bg-yellow-900/20 rounded-lg p-3 text-center">
                <p className="text-sm font-semibold text-yellow-700 dark:text-yellow-400">
                  🏆 Nível máximo atingido!
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: "📂", value: state.casesCompleted, label: "Casos Resolvidos" },
          { icon: "🧮", value: state.totalCalculations, label: "Cálculos" },
          { icon: <Flame className="w-5 h-5 text-orange-500" />, value: `${state.streakDays}d`, label: "Streak Atual" },
          { icon: <Target className="w-5 h-5 text-green-500" />, value: `${accuracy}%`, label: "Taxa de Acerto" },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 + 0.1 }}
          >
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex justify-center mb-2">
                  {typeof s.icon === "string" ? <span className="text-2xl">{s.icon}</span> : s.icon}
                </div>
                <div className="text-xl font-bold text-foreground value-display">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Career Roadmap */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Jornada de Carreira
        </h2>
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              {LEVELS.map((lvl, i) => {
                const isCompleted = state.xp >= lvl.maxXp;
                const isCurrent = state.xp >= lvl.minXp && state.xp < lvl.maxXp;
                const isLocked = state.xp < lvl.minXp;
                return (
                  <div key={lvl.level} className="flex items-center gap-3 py-2">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 border-2",
                      isCompleted && "border-transparent",
                      isCurrent && "border-primary",
                      isLocked && "border-muted opacity-40"
                    )}
                      style={{ backgroundColor: isLocked ? undefined : `${lvl.color}20`, borderColor: isCurrent ? lvl.color : undefined }}>
                      <span>{lvl.emoji}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className={cn(
                          "text-sm font-medium",
                          isLocked ? "text-muted-foreground" : "text-foreground"
                        )}>{lvl.name}</p>
                        {isCurrent && (
                          <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                            style={{ backgroundColor: `${lvl.color}20`, color: lvl.color }}>
                            Atual
                          </span>
                        )}
                        {isCompleted && <span className="text-green-500 text-xs">✓</span>}
                      </div>
                      <p className="text-xs text-muted-foreground">{lvl.minXp} XP</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Next goals */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Próximas Conquistas
        </h2>
        <Card>
          <CardContent className="p-4 space-y-3">
            {BADGES.filter(b => !state.badges.some(ub => ub.id === b.id)).slice(0, 4).map(badge => (
              <div key={badge.id} className="flex items-center gap-3">
                <span className="text-xl opacity-50">{badge.emoji}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground">{badge.name}</p>
                  <p className="text-xs text-muted-foreground">{badge.description}</p>
                </div>
                <span className="text-xs text-muted-foreground">Bloqueado</span>
              </div>
            ))}
            {BADGES.filter(b => !state.badges.some(ub => ub.id === b.id)).length === 0 && (
              <p className="text-sm text-center text-muted-foreground py-4">
                🎉 Todos os badges desbloqueados!
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
