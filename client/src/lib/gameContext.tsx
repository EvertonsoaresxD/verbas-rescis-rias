import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { getLevelInfo, getNextLevel, BADGES, LEVELS } from "./calculations";

export interface Badge {
  id: string;
  unlockedAt: string;
}

export interface GameState {
  name: string;
  xp: number;
  streakDays: number;
  casesCompleted: number;
  totalCalculations: number;
  correctAnswers: number;
  badges: Badge[];
  history: HistoryEntry[];
  correctStreakCount: number; // for precision badge
  legalAnswersCorrect: number; // for CLT knowledge badge
  ritosCorrect: number; // for ritos badge
  art467Correct: number; // for art467 badge
  dailyCalculations: number; // for maratonista
  fastCalculations: number; // for raio
}

export interface HistoryEntry {
  id: string;
  date: string;
  caseTitle?: string;
  terminationType: string;
  total: number;
  procedureType: string;
  xpEarned: number;
  timeSpent?: number;
}

export interface GameContextType {
  state: GameState;
  addXP: (amount: number) => void;
  completeCalculation: (entry: Omit<HistoryEntry, "id">) => void;
  completeChallenge: (challengeId: string, points: number, badgeId?: string) => void;
  answerLegal: (correct: boolean) => void;
  answerRito: (correct: boolean) => void;
  answerArt467: (correct: boolean) => void;
  recordFastCalc: (timeMs: number) => void;
  levelUp: LevelUpEvent | null;
  newBadge: Badge | null;
  clearLevelUp: () => void;
  clearNewBadge: () => void;
  hasBadge: (id: string) => boolean;
  setName: (name: string) => void;
}

export interface LevelUpEvent {
  level: number;
  name: string;
  emoji: string;
}

const defaultState: GameState = {
  name: "Advogado",
  xp: 0,
  streakDays: 1,
  casesCompleted: 0,
  totalCalculations: 0,
  correctAnswers: 0,
  badges: [],
  history: [],
  correctStreakCount: 0,
  legalAnswersCorrect: 0,
  ritosCorrect: 0,
  art467Correct: 0,
  dailyCalculations: 0,
  fastCalculations: 0,
};

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(defaultState);
  const [levelUp, setLevelUp] = useState<LevelUpEvent | null>(null);
  const [newBadge, setNewBadge] = useState<Badge | null>(null);

  const hasBadge = useCallback((id: string) => {
    return state.badges.some(b => b.id === id);
  }, [state.badges]);

  const unlockBadge = useCallback((id: string, currentBadges: Badge[]) => {
    if (currentBadges.some(b => b.id === id)) return currentBadges;
    const badge: Badge = { id, unlockedAt: new Date().toISOString() };
    setNewBadge(badge);
    return [...currentBadges, badge];
  }, []);

  const addXP = useCallback((amount: number) => {
    setState(prev => {
      const oldLevel = getLevelInfo(prev.xp);
      const newXp = prev.xp + amount;
      const newLevel = getLevelInfo(newXp);

      if (newLevel.level > oldLevel.level) {
        setLevelUp({ level: newLevel.level, name: newLevel.name, emoji: newLevel.emoji });
      }

      let badges = [...prev.badges];

      // Advogado Trabalhista badge (level 3)
      if (newLevel.level >= 3 && !badges.some(b => b.id === "advogado_trabalhista")) {
        badges = unlockBadge("advogado_trabalhista", badges);
      }
      // Sócio badge (level 7)
      if (newLevel.level >= 7 && !badges.some(b => b.id === "socio")) {
        badges = unlockBadge("socio", badges);
      }

      return { ...prev, xp: newXp, badges };
    });
  }, [unlockBadge]);

  const completeCalculation = useCallback((entry: Omit<HistoryEntry, "id">) => {
    setState(prev => {
      const newCalc = prev.totalCalculations + 1;
      const newDaily = prev.dailyCalculations + 1;
      let badges = [...prev.badges];

      // Maratonista badge
      if (newDaily >= 10 && !badges.some(b => b.id === "maratonista")) {
        badges = unlockBadge("maratonista", badges);
      }

      const id = `calc-${Date.now()}`;
      return {
        ...prev,
        totalCalculations: newCalc,
        dailyCalculations: newDaily,
        badges,
        history: [{ ...entry, id }, ...prev.history.slice(0, 49)],
      };
    });
  }, [unlockBadge]);

  const completeChallenge = useCallback((challengeId: string, points: number, badgeId?: string) => {
    setState(prev => {
      const newCases = prev.casesCompleted + 1;
      let badges = [...prev.badges];

      // First case badge
      if (newCases === 1 && !badges.some(b => b.id === "primeiro_caso")) {
        badges = unlockBadge("primeiro_caso", badges);
      }

      // Custom badge
      if (badgeId && !badges.some(b => b.id === badgeId)) {
        badges = unlockBadge(badgeId, badges);
      }

      // Calculista Expert (50 cases)
      if (newCases >= 50 && !badges.some(b => b.id === "calculista_expert")) {
        badges = unlockBadge("calculista_expert", badges);
      }

      return { ...prev, casesCompleted: newCases, badges };
    });
    addXP(points);
  }, [addXP, unlockBadge]);

  const answerLegal = useCallback((correct: boolean) => {
    if (!correct) return;
    setState(prev => {
      const newCount = prev.legalAnswersCorrect + 1;
      let badges = [...prev.badges];

      // Conhecedor CLT badge (10 legal answers)
      if (newCount >= 10 && !badges.some(b => b.id === "conhecedor_clt")) {
        badges = unlockBadge("conhecedor_clt", badges);
      }

      return { ...prev, legalAnswersCorrect: newCount, correctAnswers: prev.correctAnswers + 1, badges };
    });
  }, [unlockBadge]);

  const answerRito = useCallback((correct: boolean) => {
    if (!correct) return;
    setState(prev => {
      const newCount = prev.ritosCorrect + 1;
      let badges = [...prev.badges];

      // Mestre dos Ritos badge (20 correct ritos)
      if (newCount >= 20 && !badges.some(b => b.id === "mestre_ritos")) {
        badges = unlockBadge("mestre_ritos", badges);
      }

      return { ...prev, ritosCorrect: newCount, correctAnswers: prev.correctAnswers + 1, badges };
    });
  }, [unlockBadge]);

  const answerArt467 = useCallback((correct: boolean) => {
    if (!correct) return;
    setState(prev => {
      const newCount = prev.art467Correct + 1;
      let badges = [...prev.badges];

      // Guardião 467 badge (15 correct)
      if (newCount >= 15 && !badges.some(b => b.id === "guardiao_467")) {
        badges = unlockBadge("guardiao_467", badges);
      }

      return { ...prev, art467Correct: newCount, correctAnswers: prev.correctAnswers + 1, badges };
    });
  }, [unlockBadge]);

  const recordFastCalc = useCallback((timeMs: number) => {
    if (timeMs < 180000) { // under 3 minutes
      setState(prev => {
        let badges = [...prev.badges];
        if (!badges.some(b => b.id === "raio")) {
          badges = unlockBadge("raio", badges);
        }
        return { ...prev, fastCalculations: prev.fastCalculations + 1, badges };
      });
    }
  }, [unlockBadge]);

  const setName = useCallback((name: string) => {
    setState(prev => ({ ...prev, name }));
  }, []);

  const clearLevelUp = useCallback(() => setLevelUp(null), []);
  const clearNewBadge = useCallback(() => setNewBadge(null), []);

  return (
    <GameContext.Provider value={{
      state,
      addXP,
      completeCalculation,
      completeChallenge,
      answerLegal,
      answerRito,
      answerArt467,
      recordFastCalc,
      levelUp,
      newBadge,
      clearLevelUp,
      clearNewBadge,
      hasBadge,
      setName,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
}
