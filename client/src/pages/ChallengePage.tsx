import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { CHALLENGES, calcularVerbas, TERMINATION_LABELS } from "@/lib/calculations";
import { useGame } from "@/lib/gameContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock, Trophy, ArrowLeft, CheckCircle2, XCircle, HelpCircle, ChevronRight, Scale
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

type AnswerState = "idle" | "correct" | "incorrect";

export default function ChallengePage() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const challenge = CHALLENGES.find(c => c.id === params.id);
  const { addXP, completeChallenge, answerLegal, answerRito, answerArt467, state } = useGame();
  const { toast } = useToast();

  const [phase, setPhase] = useState<"intro" | "calc" | "quiz" | "complete">("intro");
  const [calcResult, setCalcResult] = useState<ReturnType<typeof calcularVerbas> | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, { value: string; state: AnswerState; points: number }>>({});
  const [userAnswer, setUserAnswer] = useState("");
  const [totalEarned, setTotalEarned] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const startTime = useRef(Date.now());
  const timerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (phase === "calc" || phase === "quiz") {
      timerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTime.current) / 1000));
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [phase]);

  if (!challenge) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <Card><CardContent className="p-8 text-center">
          <p className="text-muted-foreground">Caso não encontrado.</p>
          <Link href="/desafios"><a><Button className="mt-4">Voltar</Button></a></Link>
        </CardContent></Card>
      </div>
    );
  }

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const handleStartCalc = () => {
    const result = calcularVerbas(challenge.input);
    setCalcResult(result);
    setPhase("quiz");
  };

  const checkAnswer = () => {
    const q = challenge.questions[currentQuestion];
    const trimmed = userAnswer.trim().toLowerCase();

    let isCorrect = false;
    if (q.type === "calculation" && calcResult) {
      const numAnswer = parseFloat(userAnswer.replace(",", ".").replace(/[^0-9.]/g, ""));
      isCorrect = Math.abs(numAnswer - calcResult.total) <= (q.tolerance || 50);
    } else if (q.type === "rito") {
      isCorrect = (
        trimmed === q.correctAnswer.toString().toLowerCase() ||
        trimmed.includes("sumaríssimo") || trimmed.includes("sumarissimo")
          ? q.correctAnswer === "sumarissimo"
          : q.correctAnswer === "ordinario"
      );
      if (trimmed === "sumaríssimo" || trimmed === "sumarissimo") isCorrect = q.correctAnswer === "sumarissimo";
      if (trimmed === "ordinário" || trimmed === "ordinario") isCorrect = q.correctAnswer === "ordinario";
    } else {
      isCorrect =
        trimmed === q.correctAnswer.toString().toLowerCase() ||
        trimmed.includes(q.correctAnswer.toString().toLowerCase());
    }

    const pointsEarned = isCorrect ? q.points : 0;
    setTotalEarned(prev => prev + pointsEarned);
    setAnswers(prev => ({ ...prev, [q.id]: { value: userAnswer, state: isCorrect ? "correct" : "incorrect", points: pointsEarned } }));

    if (q.type === "legal") answerLegal(isCorrect);
    if (q.type === "rito") answerRito(isCorrect);
    if (q.type === "art467") answerArt467(isCorrect);

    setTimeout(() => {
      setUserAnswer("");
      if (currentQuestion + 1 < challenge.questions.length) {
        setCurrentQuestion(prev => prev + 1);
      } else {
        clearInterval(timerRef.current);
        setPhase("complete");
        const xp = Math.round((totalEarned + pointsEarned) / challenge.questions.length * challenge.xpReward / 100 + challenge.xpReward * 0.5);
        completeChallenge(challenge.id, xp, challenge.badgeReward);
        toast({ title: `+${xp} XP ganhos!`, description: `Caso "${challenge.title}" concluído!` });
      }
    }, 1800);
  };

  const q = challenge.questions[currentQuestion];
  const qAnswer = q ? answers[q.id] : null;

  if (phase === "intro") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <Link href="/desafios">
          <a className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Voltar
          </a>
        </Link>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-purple-500 to-pink-500" />
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-semibold text-purple-500 uppercase tracking-wide">
                  {challenge.subtitle}
                </span>
                <span className="text-xs text-muted-foreground">
                  {"⭐".repeat(challenge.difficulty)}
                </span>
              </div>
              <h1 className="text-xl font-bold text-foreground mb-1">📂 {challenge.title}</h1>
              <div className="h-px bg-border my-4" />

              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
                    👤 PERFIL DO CASO
                  </p>
                  <p className="text-sm text-foreground leading-relaxed">{challenge.description}</p>
                </div>

                <div className="h-px bg-border" />

                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    🎯 SUA MISSÃO
                  </p>
                  <ol className="space-y-1.5">
                    {challenge.questions.map((q, i) => (
                      <li key={q.id} className="text-sm text-foreground flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        {q.text}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground pt-1">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" /> {challenge.timeMinutes} minutos
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-purple-500" /> {challenge.xpReward} XP
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Calculator Preview */}
        {calcResult === null && (
          <Card>
            <CardContent className="p-4">
              <p className="text-sm font-medium text-foreground mb-3">
                Dados do Contrato (referência):
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><span className="text-muted-foreground">Admissão:</span> <span>{challenge.input.admissionDate}</span></div>
                <div><span className="text-muted-foreground">Demissão:</span> <span>{challenge.input.terminationDate}</span></div>
                <div><span className="text-muted-foreground">Salário:</span> <span>{formatBRL(challenge.input.salary)}</span></div>
                <div><span className="text-muted-foreground">Rescisão:</span> <span>{TERMINATION_LABELS[challenge.input.terminationType]}</span></div>
              </div>
            </CardContent>
          </Card>
        )}

        <Button className="w-full" size="lg" onClick={handleStartCalc}>
          🎮 Iniciar Desafio
        </Button>
      </div>
    );
  }

  if (phase === "quiz") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Timer Header */}
        <div className="flex items-center justify-between">
          <Link href="/desafios">
            <a className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> Sair
            </a>
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className={cn("font-mono font-semibold", elapsed > challenge.timeMinutes * 50 && "text-red-500")}>
              {formatTime(elapsed)}
            </span>
          </div>
          <div className="text-xs text-muted-foreground">
            {currentQuestion + 1}/{challenge.questions.length}
          </div>
        </div>

        {/* Calculation Result (collapsed) */}
        {calcResult && (
          <Card className="bg-muted/30">
            <CardContent className="p-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Resultado do Cálculo
              </p>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-sm text-foreground">
                  Total: <strong className="value-display">{formatBRL(calcResult.total)}</strong>
                </span>
                <span className={cn(
                  "text-xs px-2 py-1 rounded-full font-medium",
                  calcResult.procedureType === "sumarissimo"
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                )}>
                  <Scale className="w-3 h-3 inline mr-1" />
                  {calcResult.procedureType === "sumarissimo" ? "Sumaríssimo" : "Ordinário"}
                </span>
              </div>
              <div className="mt-2 space-y-1">
                {calcResult.verbas.slice(0, 4).map(v => (
                  <div key={v.name} className="flex justify-between text-xs text-muted-foreground">
                    <span>{v.name}</span>
                    <span className="value-display">{formatBRL(v.value)}</span>
                  </div>
                ))}
                {calcResult.verbas.length > 4 && (
                  <p className="text-xs text-muted-foreground">+{calcResult.verbas.length - 4} outras verbas...</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`question-${currentQuestion}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card className={cn(
              "transition-colors",
              qAnswer?.state === "correct" && "feedback-correct border",
              qAnswer?.state === "incorrect" && "feedback-incorrect border"
            )}>
              <CardContent className="p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-7 h-7 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
                    <HelpCircle className="w-4 h-4 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                      Questão {currentQuestion + 1} — {q.points} pontos
                    </p>
                    <p className="text-sm font-medium text-foreground">{q.text}</p>
                  </div>
                </div>

                {!qAnswer && (
                  <div className="flex gap-2">
                    <Input
                      value={userAnswer}
                      onChange={e => setUserAnswer(e.target.value)}
                      placeholder={
                        q.type === "calculation" ? "Informe o valor total em R$..."
                          : q.type === "rito" ? "sumaríssimo ou ordinário"
                          : "Digite sua resposta..."
                      }
                      className="text-sm"
                      onKeyDown={e => e.key === "Enter" && userAnswer.trim() && checkAnswer()}
                      autoFocus
                    />
                    <Button onClick={checkAnswer} disabled={!userAnswer.trim()}>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}

                {qAnswer && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      {qAnswer.state === "correct" ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500" />
                      )}
                      <span className="text-sm font-medium">
                        {qAnswer.state === "correct" ? `Correto! +${qAnswer.points} pts` : "Resposta incorreta"}
                      </span>
                    </div>
                    <div className="bg-background/50 rounded-lg p-3">
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Explicação:</p>
                      <p className="text-xs text-foreground">{q.explanation}</p>
                    </div>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  if (phase === "complete") {
    const totalPossible = challenge.questions.reduce((s, q) => s + q.points, 0);
    const accuracy = Math.round((totalEarned / totalPossible) * 100);

    return (
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500" />
            <CardContent className="p-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, delay: 0.2 }}
                className="text-5xl mb-4"
              >
                {accuracy >= 80 ? "🏆" : accuracy >= 50 ? "👍" : "📚"}
              </motion.div>

              <h1 className="text-xl font-bold text-foreground mb-1">Caso Concluído!</h1>
              <p className="text-sm text-muted-foreground mb-6">{challenge.title}</p>

              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-muted rounded-lg p-3">
                  <div className="text-xl font-bold text-foreground">{accuracy}%</div>
                  <div className="text-xs text-muted-foreground">Precisão</div>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <div className="text-xl font-bold text-foreground">{formatTime(elapsed)}</div>
                  <div className="text-xs text-muted-foreground">Tempo</div>
                </div>
                <div className="bg-purple-100 dark:bg-purple-900/30 rounded-lg p-3">
                  <div className="text-xl font-bold text-purple-600">
                    +{Math.round(accuracy / 100 * challenge.xpReward + challenge.xpReward * 0.5)}
                  </div>
                  <div className="text-xs text-muted-foreground">XP</div>
                </div>
              </div>

              {/* Question recap */}
              <div className="text-left space-y-2 mb-6">
                {challenge.questions.map((q, i) => {
                  const a = answers[q.id];
                  return (
                    <div key={q.id} className="flex items-start gap-2">
                      {a?.state === "correct"
                        ? <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                        : <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />}
                      <p className="text-xs text-muted-foreground">{q.text}</p>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-3">
                <Link href="/desafios">
                  <a className="flex-1"><Button variant="outline" className="w-full">Ver Todos os Casos</Button></a>
                </Link>
                <Link href="/progresso">
                  <a className="flex-1"><Button className="w-full">Meu Progresso</Button></a>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return null;
}
