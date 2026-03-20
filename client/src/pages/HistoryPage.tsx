import { useGame } from "@/lib/gameContext";
import { motion } from "framer-motion";
import { History, Scale } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function HistoryPage() {
  const { state } = useGame();

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <History className="w-5 h-5 text-muted-foreground" />
          Histórico de Cálculos
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {state.history.length} registro{state.history.length !== 1 ? "s" : ""}
        </p>
      </div>

      {state.history.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <History className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
            <p className="text-sm text-muted-foreground">
              Nenhum cálculo realizado ainda.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Use a calculadora ou resolva um desafio para criar seu histórico.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {state.history.map((entry, i) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn(
                          "text-xs px-2 py-0.5 rounded-full font-medium",
                          entry.procedureType === "sumarissimo"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                        )}>
                          <Scale className="w-3 h-3 inline mr-1" />
                          {entry.procedureType === "sumarissimo" ? "Sumaríssimo" : "Ordinário"}
                        </span>
                        {entry.caseTitle && (
                          <span className="text-xs text-purple-600 font-medium">🎯 Desafio</span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-foreground">
                        {entry.terminationType}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {format(parseISO(entry.date), "d 'de' MMMM 'de' yyyy, HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-foreground value-display">{formatBRL(entry.total)}</div>
                      <div className="text-xs text-purple-500 font-medium">+{entry.xpEarned} XP</div>
                      {entry.timeSpent && (
                        <div className="text-xs text-muted-foreground">
                          {Math.floor(entry.timeSpent / 60)}min {entry.timeSpent % 60}s
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
