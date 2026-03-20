import { useGame } from "@/lib/gameContext";
import { BADGES } from "@/lib/calculations";
import { motion } from "framer-motion";
import { Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

const categoryLabels: Record<string, string> = {
  conhecimento: "Conhecimento Jurídico",
  velocidade: "Velocidade & Dedicação",
  carreira: "Carreira",
};

export default function AchievementsPage() {
  const { state } = useGame();

  const unlockedCount = state.badges.length;
  const totalCount = BADGES.length;

  const grouped = Object.entries(
    BADGES.reduce((acc, badge) => {
      const cat = badge.category;
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(badge);
      return acc;
    }, {} as Record<string, typeof BADGES>)
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            Conquistas
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {unlockedCount} de {totalCount} desbloqueadas
          </p>
        </div>
        <div className="text-right">
          <div className="text-xl font-bold text-amber-500">{Math.round((unlockedCount / totalCount) * 100)}%</div>
          <div className="text-xs text-muted-foreground">completo</div>
        </div>
      </div>

      {/* Progress */}
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(unlockedCount / totalCount) * 100}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
        />
      </div>

      {/* Badge groups */}
      {grouped.map(([cat, badges]) => (
        <div key={cat}>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            {categoryLabels[cat] || cat}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {badges.map((badge, i) => {
              const unlocked = state.badges.find(ub => ub.id === badge.id);
              return (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Card className={cn(
                    "transition-all",
                    unlocked
                      ? "border-amber-200 dark:border-amber-800/50 bg-amber-50/50 dark:bg-amber-900/10"
                      : "opacity-50"
                  )}>
                    <CardContent className="p-4 text-center">
                      <div className={cn("text-3xl mb-2", !unlocked && "grayscale")}>
                        {badge.emoji}
                      </div>
                      <p className="text-xs font-semibold text-foreground mb-0.5">{badge.name}</p>
                      <p className="text-xs text-muted-foreground">{badge.description}</p>
                      {unlocked && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
                          ✓ Desbloqueado
                        </p>
                      )}
                      {!unlocked && (
                        <p className="text-xs text-muted-foreground mt-2">🔒 Bloqueado</p>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
