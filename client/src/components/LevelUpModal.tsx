import { useEffect, useState } from "react";
import { LevelUpEvent } from "@/lib/gameContext";
import { getLevelInfo, LEVELS } from "@/lib/calculations";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

interface Props {
  event: LevelUpEvent;
  onClose: () => void;
}

export default function LevelUpModal({ event, onClose }: Props) {
  const [visible, setVisible] = useState(true);

  const levelData = LEVELS.find(l => l.level === event.level);

  const unlocked: string[] = [];
  if (event.level === 3) unlocked.push("Casos Complexos");
  if (event.level === 4) unlocked.push("Modo Contra o Relógio", "Casos Polêmicos");
  if (event.level === 5) unlocked.push("Desafios Avançados");
  if (event.level === 6) unlocked.push("Casos de Elite");
  if (event.level === 7) unlocked.push("Todas as Funcionalidades Desbloqueadas!");

  return (
    <AnimatePresence>
      {visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => { setVisible(false); setTimeout(onClose, 300); }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="relative bg-card border border-border rounded-xl p-8 max-w-sm w-full text-center shadow-2xl"
          >
            {/* Confetti particles */}
            <ConfettiEffect />

            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
              className="text-6xl mb-4"
            >
              {event.emoji}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">
                Parabéns! Você subiu para
              </p>
              <h2 className="text-xl font-bold text-foreground mb-2">{event.name}</h2>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold mb-4"
                style={{ backgroundColor: `${levelData?.color}20`, color: levelData?.color }}>
                Nível {event.level}
              </div>

              {unlocked.length > 0 && (
                <div className="bg-muted rounded-lg p-3 mb-4 text-left">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
                    Desbloqueado:
                  </p>
                  {unlocked.map(u => (
                    <p key={u} className="text-sm text-foreground flex items-center gap-1.5">
                      <span className="text-green-500">✓</span> {u}
                    </p>
                  ))}
                </div>
              )}

              <Button className="w-full" onClick={() => { setVisible(false); setTimeout(onClose, 300); }}>
                Continuar
              </Button>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function ConfettiEffect() {
  const pieces = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    color: ["#3B82F6", "#8B5CF6", "#10B981", "#F59E0B", "#EF4444", "#EC4899"][i % 6],
    size: 6 + Math.random() * 6,
    delay: Math.random() * 0.5,
    duration: 1.5 + Math.random() * 1,
  }));

  return (
    <>
      {pieces.map(p => (
        <motion.div
          key={p.id}
          className="absolute top-0 rounded-sm pointer-events-none"
          style={{
            left: `${p.x}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
          }}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{ y: 300, opacity: 0, rotate: 720 }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }}
        />
      ))}
    </>
  );
}
