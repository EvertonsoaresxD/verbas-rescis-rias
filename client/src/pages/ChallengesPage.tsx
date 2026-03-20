import { Link } from "wouter";
import { CHALLENGES } from "@/lib/calculations";
import { useGame } from "@/lib/gameContext";
import { motion } from "framer-motion";
import { Trophy, Clock, Star, Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const categoryLabels: Record<string, { label: string; color: string; icon: string }> = {
  basico: { label: "Casos Básicos", color: "text-green-600 bg-green-50 dark:bg-green-900/20", icon: "💼" },
  complexo: { label: "Casos Complexos", color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20", icon: "⚡" },
  polemico: { label: "Casos Polêmicos", color: "text-red-600 bg-red-50 dark:bg-red-900/20", icon: "🔥" },
  rapido: { label: "Contra o Relógio", color: "text-purple-600 bg-purple-50 dark:bg-purple-900/20", icon: "🏃" },
};

export default function ChallengesPage() {
  const { state } = useGame();

  const completedIds = new Set(state.history.map(h => h.caseTitle).filter(Boolean));

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Trophy className="w-5 h-5 text-purple-500" />
          Desafios
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {state.casesCompleted} de {CHALLENGES.length} casos resolvidos
        </p>
      </div>

      {/* Progress bar */}
      <div className="mb-6">
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(state.casesCompleted / CHALLENGES.length) * 100}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {Math.round((state.casesCompleted / CHALLENGES.length) * 100)}% completo
        </p>
      </div>

      {/* Category groups */}
      {(["basico", "complexo", "polemico", "rapido"] as const).map(cat => {
        const catChallenges = CHALLENGES.filter(c => c.category === cat);
        const catInfo = categoryLabels[cat];
        return (
          <div key={cat} className="mb-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
              <span>{catInfo.icon}</span>
              {catInfo.label}
            </h2>
            <div className="space-y-3">
              {catChallenges.map((challenge, i) => {
                const isCompleted = completedIds.has(challenge.title);
                return (
                  <motion.div
                    key={challenge.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link href={`/desafios/${challenge.id}`}>
                      <a>
                        <Card className={cn("card-hover cursor-pointer", isCompleted && "opacity-75")}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", catInfo.color)}>
                                    {challenge.subtitle}
                                  </span>
                                  {isCompleted && (
                                    <span className="text-xs text-green-600 font-medium">✓ Concluído</span>
                                  )}
                                </div>
                                <h3 className="font-semibold text-sm text-foreground">{challenge.title}</h3>
                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                  {challenge.description.substring(0, 100)}...
                                </p>
                              </div>
                              <div className="shrink-0 text-right space-y-1">
                                <div className="text-xs text-muted-foreground flex items-center justify-end gap-1">
                                  <Clock className="w-3 h-3" />
                                  {challenge.timeMinutes} min
                                </div>
                                <div className="text-xs font-semibold text-purple-500">
                                  +{challenge.xpReward} XP
                                </div>
                                <div className="flex justify-end">
                                  {"⭐".repeat(challenge.difficulty).padEnd(3, "☆")}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </a>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
