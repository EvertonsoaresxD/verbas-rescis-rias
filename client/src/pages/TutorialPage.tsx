import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { calcularVerbas } from "@/lib/calculations";
import { useGame } from "@/lib/gameContext";
import {
  GraduationCap, ChevronRight, ChevronLeft, Check, Calculator,
  Scale, AlertTriangle, BookOpen, Trophy
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const steps = [
  {
    id: 0,
    icon: "👋",
    title: "Bem-vindo ao Escritório!",
    subtitle: "Introdução",
    content: () => (
      <div className="space-y-4">
        <div className="bg-primary/10 rounded-xl p-5 text-center">
          <p className="text-4xl mb-3">⚖️</p>
          <h3 className="font-bold text-foreground mb-2">Você foi contratado!</h3>
          <p className="text-sm text-muted-foreground">
            Um escritório de advocacia trabalhista acaba de contratá-lo. Sua primeira missão: entender como calcular verbas rescisórias corretamente.
          </p>
        </div>
        <div className="space-y-3">
          <h4 className="font-semibold text-sm text-foreground">O que são verbas rescisórias?</h4>
          <p className="text-sm text-muted-foreground">
            São os valores que o empregador deve pagar ao empregado quando o contrato de trabalho é encerrado. Cada tipo de rescisão gera direitos diferentes, e cálculos incorretos podem prejudicar o trabalhador ou gerar passivo para a empresa.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: "💰", label: "Saldo de Salário" },
              { icon: "📅", label: "Aviso Prévio" },
              { icon: "🏖️", label: "Férias + 1/3" },
            ].map(item => (
              <div key={item.label} className="bg-muted rounded-lg p-3 text-center">
                <div className="text-xl mb-1">{item.icon}</div>
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 1,
    icon: "🧮",
    title: "Seu Primeiro Cálculo",
    subtitle: "Passo a Passo",
    content: () => {
      const result = calcularVerbas({
        admissionDate: "2023-11-15",
        terminationDate: "2026-03-15",
        salary: 1800,
        terminationType: "sem_justa_causa",
        fgtsBalance: 4320,
      });
      return (
        <div className="space-y-4">
          <div className="bg-muted rounded-lg p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Caso Exemplo</p>
            <p className="text-sm text-foreground">
              <strong>Maria</strong>, recepcionista, demitida sem justa causa. Salário: <strong>R$ 1.800,00</strong>. Contrato de 2 anos e 4 meses.
            </p>
          </div>
          <p className="text-sm text-muted-foreground">Veja como cada verba é calculada:</p>
          <div className="space-y-2">
            {result.verbas.slice(0, 5).map((v, i) => (
              <motion.div
                key={v.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15 }}
                className="flex items-start justify-between gap-3 p-3 bg-muted/50 rounded-lg"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{v.name}</p>
                  <p className="text-xs text-muted-foreground">{v.calculation}</p>
                  <p className="text-xs text-primary">{v.legalBasis}</p>
                </div>
                <span className="text-sm font-bold text-foreground shrink-0 value-display">
                  {formatBRL(v.value)}
                </span>
              </motion.div>
            ))}
          </div>
          <div className="flex justify-between items-center p-3 bg-primary/10 rounded-lg">
            <span className="font-bold text-sm text-foreground">TOTAL</span>
            <span className="font-bold text-primary value-display">{formatBRL(result.total)}</span>
          </div>
        </div>
      );
    },
  },
  {
    id: 2,
    icon: "⚖️",
    title: "Entendendo os Ritos",
    subtitle: "Sumaríssimo vs Ordinário",
    content: () => {
      const SM = 1518;
      return (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            O rito processual determina como o processo trabalhista tramitará na Justiça do Trabalho. É calculado com base no valor total das verbas.
          </p>
          <div className="grid grid-cols-1 gap-3">
            <div className="border border-green-200 dark:border-green-800/50 rounded-lg p-4 bg-green-50 dark:bg-green-900/10">
              <div className="flex items-center gap-2 mb-2">
                <Scale className="w-4 h-4 text-green-600" />
                <span className="font-bold text-sm text-green-700 dark:text-green-400">Rito Sumaríssimo</span>
                <span className="text-xs bg-green-100 dark:bg-green-800/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full">Art. 852-A CLT</span>
              </div>
              <p className="text-sm text-foreground mb-2">Valor da causa ≤ 40 salários mínimos</p>
              <p className="text-sm text-muted-foreground">
                Limite: 40 × {formatBRL(SM)} = <strong>{formatBRL(SM * 40)}</strong>
              </p>
              <ul className="mt-2 space-y-1">
                {["Audiência única", "Processo mais rápido", "Até 2 testemunhas"].map(t => (
                  <li key={t} className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-green-500" /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-blue-200 dark:border-blue-800/50 rounded-lg p-4 bg-blue-50 dark:bg-blue-900/10">
              <div className="flex items-center gap-2 mb-2">
                <Scale className="w-4 h-4 text-blue-600" />
                <span className="font-bold text-sm text-blue-700 dark:text-blue-400">Rito Ordinário</span>
              </div>
              <p className="text-sm text-foreground mb-2">Valor da causa {'>'} 40 salários mínimos</p>
              <p className="text-sm text-muted-foreground">Acima de {formatBRL(SM * 40)}</p>
              <ul className="mt-2 space-y-1">
                {["Múltiplas audiências", "Instrução mais ampla", "Mais testemunhas"].map(t => (
                  <li key={t} className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-blue-500" /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="bg-muted rounded-lg p-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">💡 Dica prática</p>
            <p className="text-xs text-muted-foreground">
              Calcule sempre o valor total antes de distribuir a ação para indicar o rito correto na petição inicial (Art. 840, §1º CLT).
            </p>
          </div>
        </div>
      );
    },
  },
  {
    id: 3,
    icon: "📖",
    title: "Artigo 467 na Prática",
    subtitle: "Parcelas Incontroversas",
    content: () => (
      <div className="space-y-4">
        <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50 rounded-lg p-4">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-700 dark:text-amber-300">
            O Art. 467 CLT é uma das armas mais poderosas do advogado trabalhista. Ignorá-lo é deixar dinheiro na mesa.
          </p>
        </div>
        <div className="space-y-3">
          <h4 className="font-semibold text-sm text-foreground">O que diz o Art. 467?</h4>
          <p className="text-sm text-muted-foreground">
            Em caso de rescisão do contrato, o empregador deve pagar, até a primeira audiência, as parcelas que ele mesmo reconhece como devidas (incontroversas). Quem não paga, paga 50% a mais.
          </p>
          <div className="space-y-2">
            {[
              { label: "Saldo de Salário", article: "Art. 462", sure: true },
              { label: "Férias Vencidas + 1/3", article: "Art. 146", sure: true },
              { label: "13º Proporcional", article: "Lei 4.090", sure: true },
              { label: "Aviso Prévio", article: "Art. 487", sure: false },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-3 p-2 rounded-lg border border-border">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  item.sure ? "bg-amber-500" : "bg-muted-foreground/40"
                )} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.article}</p>
                </div>
                <span className={cn(
                  "text-xs px-2 py-0.5 rounded-full font-medium",
                  item.sure
                    ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                    : "bg-muted text-muted-foreground"
                )}>
                  {item.sure ? "Incontroversa" : "Pode variar"}
                </span>
              </div>
            ))}
          </div>
          <div className="bg-muted rounded-lg p-3">
            <p className="text-xs text-muted-foreground">
              <strong>Na petição inicial:</strong> Sempre destaque as parcelas incontroversas e peça ao juiz que ordene seu pagamento imediato com base no Art. 467. Isso agiliza o recebimento do cliente e pressiona o réu.
            </p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 4,
    icon: "🎯",
    title: "Missão Completa!",
    subtitle: "Primeiro Desafio",
    content: ({ onFinish }: { onFinish: () => void }) => (
      <div className="space-y-4">
        <div className="text-center py-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="text-5xl mb-3"
          >
            🎉
          </motion.div>
          <h3 className="text-lg font-bold text-foreground mb-1">Tutorial Concluído!</h3>
          <p className="text-sm text-muted-foreground">
            Você aprendeu os fundamentos de verbas rescisórias. Agora é hora de praticar!
          </p>
        </div>
        <div className="space-y-2">
          {[
            "Calcular saldo de salário, aviso prévio, férias e 13º",
            "Identificar o rito processual correto",
            "Aplicar o Art. 467 (parcelas incontroversas)",
            "Usar a calculadora profissional",
          ].map((item, i) => (
            <motion.div
              key={item}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-2"
            >
              <div className="w-5 h-5 bg-green-500/10 rounded-full flex items-center justify-center">
                <Check className="w-3 h-3 text-green-500" />
              </div>
              <p className="text-sm text-foreground">{item}</p>
            </motion.div>
          ))}
        </div>
        <div className="flex flex-col gap-2 pt-2">
          <Link href="/desafios/caso-001">
            <a>
              <Button className="w-full">
                <Trophy className="w-4 h-4 mr-2" />
                Iniciar Caso #001 — A Demissão de Maria
              </Button>
            </a>
          </Link>
          <Link href="/calculadora">
            <a>
              <Button variant="outline" className="w-full">
                <Calculator className="w-4 h-4 mr-2" />
                Ir para a Calculadora
              </Button>
            </a>
          </Link>
        </div>
      </div>
    ),
  },
];

export default function TutorialPage() {
  const [step, setStep] = useState(0);
  const { addXP } = useGame();

  const current = steps[step];
  const isLast = step === steps.length - 1;

  const goNext = () => {
    if (step < steps.length - 1) {
      if (step === steps.length - 2) addXP(25); // bonus for finishing tutorial
      setStep(s => s + 1);
    }
  };

  const goPrev = () => {
    if (step > 0) setStep(s => s - 1);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-amber-500" />
          Tutorial Interativo
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Passo {step + 1} de {steps.length}
        </p>
      </div>

      {/* Progress steps */}
      <div className="flex items-center gap-1.5">
        {steps.map((s, i) => (
          <div
            key={i}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300 flex-1",
              i < step ? "bg-primary" : i === step ? "bg-primary/60" : "bg-muted"
            )}
          />
        ))}
      </div>

      {/* Content Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-5">
                <span className="text-3xl">{current.icon}</span>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">{current.subtitle}</p>
                  <h2 className="text-lg font-bold text-foreground">{current.title}</h2>
                </div>
              </div>
              {current.content({ onFinish: () => {} } as any)}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      {!isLast && (
        <div className="flex justify-between">
          <Button variant="outline" onClick={goPrev} disabled={step === 0}>
            <ChevronLeft className="w-4 h-4 mr-1" /> Anterior
          </Button>
          <Button onClick={goNext}>
            Próximo <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}
