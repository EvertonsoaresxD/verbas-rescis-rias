import { useEffect } from "react";
import { Badge } from "@/lib/gameContext";
import { BADGES } from "@/lib/calculations";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface Props {
  badge: Badge;
  onClose: () => void;
}

export default function BadgeToast({ badge, onClose }: Props) {
  const info = BADGES.find(b => b.id === badge.id);

  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  if (!info) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 100, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="fixed top-4 right-4 z-50 flex items-center gap-3 bg-card border border-border rounded-xl p-4 shadow-xl max-w-xs"
    >
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
        className="text-3xl shrink-0"
      >
        {info.emoji}
      </motion.div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-primary uppercase tracking-wide">Badge Desbloqueado!</p>
        <p className="text-sm font-bold text-foreground">{info.name}</p>
        <p className="text-xs text-muted-foreground truncate">{info.description}</p>
      </div>
      <button onClick={onClose}
        className="shrink-0 w-6 h-6 flex items-center justify-center rounded-full hover:bg-muted text-muted-foreground">
        <X className="w-3 h-3" />
      </button>
    </motion.div>
  );
}
