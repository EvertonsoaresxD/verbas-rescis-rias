import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, FileText, AlertCircle, CheckCircle2, Clock, Wifi, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Aula {
  data: string;
  dataISO: string;
  titulo: string;
  descricao?: string;
  peca?: string;
  tipo: "aula" | "feriado" | "prova" | "online";
  pecaNum?: number;
  oab?: boolean;
}

const AULAS: Aula[] = [
  {
    data: "06/03/2026",
    dataISO: "2026-03-06",
    titulo: "Apresentação do Cronograma",
    descricao: "Revisão de Conteúdo: Estrutura, Organização e Competência da Justiça do Trabalho",
    tipo: "aula",
  },
  {
    data: "13/03/2026",
    dataISO: "2026-03-13",
    titulo: "Cálculo de Verbas Rescisórias",
    descricao: "Cálculo de Verbas de Rescisão Contratual. Problema Prático",
    tipo: "aula",
  },
  {
    data: "20/03/2026",
    dataISO: "2026-03-20",
    titulo: "Petição Inicial — Procedimento Sumaríssimo",
    descricao: "Elaboração de peça processual",
    peca: "Petição Inicial — Rito Sumaríssimo",
    pecaNum: 1,
    tipo: "aula",
  },
  {
    data: "27/03/2026",
    dataISO: "2026-03-27",
    titulo: "Petição Inicial — Procedimento Ordinário",
    descricao: "Elaboração de peça processual — Aula Online",
    peca: "Petição Inicial — Rito Ordinário",
    pecaNum: 2,
    tipo: "online",
  },
  {
    data: "03/04/2026",
    dataISO: "2026-04-03",
    titulo: "Feriado de Páscoa",
    tipo: "feriado",
  },
  {
    data: "10/04/2026",
    dataISO: "2026-04-10",
    titulo: "Petição Inicial — Danos Morais / Acidente de Trabalho",
    descricao: "Elaboração de peça processual nos moldes do Exame da OAB",
    peca: "Petição Inicial — Indenização por Danos Morais (Acidente de Trabalho)",
    pecaNum: 3,
    oab: true,
    tipo: "aula",
  },
  {
    data: "17/04/2026",
    dataISO: "2026-04-17",
    titulo: "Feriado Municipal de Taquara",
    tipo: "feriado",
  },
  {
    data: "24/04/2026",
    dataISO: "2026-04-24",
    titulo: "Petição Inicial — Danos Morais / Assédio Moral",
    descricao: "Elaboração de peça processual nos moldes do Exame da OAB",
    peca: "Petição Inicial — Indenização por Danos Morais (Assédio Moral)",
    pecaNum: 4,
    oab: true,
    tipo: "aula",
  },
  {
    data: "01/05/2026",
    dataISO: "2026-05-01",
    titulo: "Feriado — Dia do Trabalhador",
    tipo: "feriado",
  },
  {
    data: "08/05/2026",
    dataISO: "2026-05-08",
    titulo: "Petição — Exceção de Incompetência em Razão do Lugar",
    descricao: "Elaboração de peça processual",
    peca: "Exceção de Incompetência em Razão do Lugar",
    pecaNum: 5,
    tipo: "aula",
  },
  {
    data: "15/05/2026",
    dataISO: "2026-05-15",
    titulo: "Petição — Contestação: Preliminares e Mérito",
    descricao: "Elaboração de peça processual nos moldes do Exame da OAB",
    peca: "Contestação com Preliminares e Mérito",
    pecaNum: 6,
    oab: true,
    tipo: "aula",
  },
  {
    data: "22/05/2026",
    dataISO: "2026-05-22",
    titulo: "PROVA DO GRAU 1",
    descricao: "Elaboração de peça nos moldes do Exame da OAB",
    tipo: "prova",
    oab: true,
  },
  {
    data: "29/05/2026",
    dataISO: "2026-05-29",
    titulo: "Recurso Ordinário",
    descricao: "Elaboração de peça processual",
    peca: "Recurso Ordinário",
    pecaNum: 7,
    tipo: "aula",
  },
  {
    data: "05/06/2026",
    dataISO: "2026-06-05",
    titulo: "Agravo de Instrumento",
    descricao: "Elaboração de peça processual — Aula Online",
    peca: "Agravo de Instrumento",
    pecaNum: 8,
    tipo: "online",
  },
  {
    data: "12/06/2026",
    dataISO: "2026-06-12",
    titulo: "Embargos à Penhora",
    descricao: "Elaboração de peça processual",
    peca: "Embargos à Penhora",
    pecaNum: 9,
    tipo: "aula",
  },
  {
    data: "19/06/2026",
    dataISO: "2026-06-19",
    titulo: "Embargos à Execução",
    descricao: "Elaboração de peça processual nos moldes do Exame da OAB",
    peca: "Embargos à Execução",
    pecaNum: 10,
    oab: true,
    tipo: "aula",
  },
  {
    data: "26/06/2026",
    dataISO: "2026-06-26",
    titulo: "Desconsideração da Personalidade Jurídica",
    descricao: "Incidente de Desconsideração da Personalidade Jurídica. Redirecionamento contra Sócio e Ex-Sócio — Aula Online",
    peca: "Incidente de Desconsideração da Personalidade Jurídica",
    pecaNum: 11,
    tipo: "online",
  },
  {
    data: "03/07/2026",
    dataISO: "2026-07-03",
    titulo: "PROVA DO GRAU 2",
    descricao: "Elaboração de peça processual nos moldes do Exame da OAB",
    tipo: "prova",
    oab: true,
  },
];

const PECAS_INFO: Record<number, { dica: string; artigos: string[] }> = {
  1: {
    dica: "No rito sumaríssimo, o valor da causa não pode ultrapassar 40 salários mínimos (Art. 852-A CLT). Todos os pedidos devem ter valores líquidos e determinados (Art. 840, §1º CLT).",
    artigos: ["Art. 840 CLT", "Art. 852-A CLT", "Art. 852-B CLT"],
  },
  2: {
    dica: "No rito ordinário, aplica-se quando o valor da causa supera 40 salários mínimos ou em dissídios coletivos. A petição deve conter: qualificação, fatos, fundamentos e pedidos.",
    artigos: ["Art. 840 CLT", "Art. 763 CLT", "Art. 769 CLT"],
  },
  3: {
    dica: "Para danos morais por acidente de trabalho, demonstre: a) nexo causal entre o acidente e o trabalho; b) culpa ou dolo do empregador; c) o dano sofrido (físico, psicológico).",
    artigos: ["Art. 7°, XXVIII CF/88", "Art. 927 CC", "Art. 186 CC", "Art. 932, III CC"],
  },
  4: {
    dica: "Assédio moral: atos repetitivos que visam degradar, humilhar ou constrangir o trabalhador. Comprove com: testemunhas, e-mails, registros médicos. Fundamente na responsabilidade civil do empregador.",
    artigos: ["Art. 5°, X CF/88", "Art. 186 CC", "Art. 927 CC", "Art. 483 CLT"],
  },
  5: {
    dica: "A exceção de incompetência deve ser arguida na primeira oportunidade (Art. 800 CLT). Indique o foro correto: regra geral é o local da prestação dos serviços (Art. 651 CLT).",
    artigos: ["Art. 651 CLT", "Art. 800 CLT"],
  },
  6: {
    dica: "Na contestação: (1) Preliminares (prescrição, ilegitimidade, inépcia); (2) Impugnação específica de cada pedido; (3) Juntada de documentos. Silêncio implica confissão (Art. 341 CPC/2015).",
    artigos: ["Art. 847 CLT", "Art. 341 CPC", "Art. 337 CPC"],
  },
  7: {
    dica: "O Recurso Ordinário (RO) é o recurso principal no processo do trabalho, equivalente à Apelação. Prazo: 8 dias. Deve impugnar especificamente cada ponto da sentença que pretende reformar.",
    artigos: ["Art. 895 CLT", "Art. 899 CLT", "Art. 896 CLT"],
  },
  8: {
    dica: "O Agravo de Instrumento (AI) serve para destrancar recurso de revista retido. Prazo: 8 dias. Deve demonstrar que o recurso de revista preenche os pressupostos de admissibilidade.",
    artigos: ["Art. 897, §§ 7° CLT", "Art. 896 CLT", "Súmula 422 TST"],
  },
  9: {
    dica: "Embargos à Penhora: oposição à constrição de bens. Motivos: bem impenhorável (bem de família, salário), excesso de penhora, bem de terceiro. Prazo: 5 dias (Art. 884 CLT).",
    artigos: ["Art. 884 CLT", "Art. 833 CPC", "Lei 8.009/90"],
  },
  10: {
    dica: "Embargos à Execução: impugnam a própria execução (título ilíquido, nulidade, inexigibilidade, excesso). Prazo: 5 dias. Matérias: Art. 884, §1º CLT.",
    artigos: ["Art. 884 CLT", "Art. 525 CPC", "Art. 917 CPC"],
  },
  11: {
    dica: "O IDPJ (Art. 133 CPC c/c Art. 795 CLT) redireciona a execução ao sócio/ex-sócio. Fundamentos: dissolução irregular, confusão patrimonial (Art. 50 CC) ou teoria menor (Art. 28 CDC).",
    artigos: ["Art. 133 CPC", "Art. 795 CLT", "Art. 50 CC", "Art. 28 CDC"],
  },
};

function getStatus(dataISO: string): "passado" | "hoje" | "proximo" | "futuro" {
  const hoje = new Date("2026-03-13");
  const data = new Date(dataISO);
  const diff = Math.floor((data.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return "passado";
  if (diff === 0) return "hoje";
  if (diff <= 14) return "proximo";
  return "futuro";
}

const tipoConfig = {
  aula: { label: "Aula", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", dot: "bg-blue-500" },
  feriado: { label: "Feriado", color: "bg-gray-100 text-gray-500 dark:bg-gray-800/50 dark:text-gray-400", dot: "bg-gray-400" },
  prova: { label: "Prova", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400", dot: "bg-red-500" },
  online: { label: "Online", color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400", dot: "bg-cyan-500" },
};

export default function CronogramaPage() {
  const [expandedPeca, setExpandedPeca] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  const totalPecas = AULAS.filter(a => a.pecaNum).length;
  const totalProvas = AULAS.filter(a => a.tipo === "prova").length;
  const totalOAB = AULAS.filter(a => a.oab && a.tipo !== "prova").length;

  const displayAulas = showAll ? AULAS : AULAS;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-primary" />
          Cronograma — 2026/1
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Prática de Processo do Trabalho · Prof.ª Me. Angela Kirschner · Direito
        </p>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: "📝", value: totalPecas, label: "Peças Processuais" },
          { icon: "📋", value: totalOAB, label: "Peças no molde OAB" },
          { icon: "🎓", value: totalProvas, label: "Provas do Grau" },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <Card>
              <CardContent className="p-3 text-center">
                <div className="text-xl mb-1">{s.icon}</div>
                <div className="text-xl font-bold text-foreground">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs">
        {Object.entries(tipoConfig).map(([key, val]) => (
          <span key={key} className="flex items-center gap-1.5">
            <span className={cn("w-2 h-2 rounded-full", val.dot)} />
            <span className="text-muted-foreground">{val.label}</span>
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span className="text-muted-foreground">Molde OAB</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-muted-foreground">Hoje</span>
        </span>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[22px] top-2 bottom-2 w-0.5 bg-border" />

        <div className="space-y-3">
          {displayAulas.map((aula, i) => {
            const status = getStatus(aula.dataISO);
            const cfg = tipoConfig[aula.tipo];
            const pecaInfo = aula.pecaNum ? PECAS_INFO[aula.pecaNum] : null;
            const isExpanded = expandedPeca === aula.pecaNum;

            return (
              <motion.div
                key={aula.dataISO}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex gap-4"
              >
                {/* Dot */}
                <div className="relative z-10 flex-shrink-0 mt-3">
                  <div className={cn(
                    "w-11 h-11 rounded-full flex flex-col items-center justify-center text-center border-2",
                    status === "hoje" && "border-green-500 bg-green-50 dark:bg-green-900/20",
                    status === "proximo" && "border-primary/60 bg-primary/5",
                    status === "passado" && "border-muted bg-muted/40",
                    status === "futuro" && "border-border bg-background",
                    aula.tipo === "feriado" && "opacity-50",
                    aula.tipo === "prova" && "border-red-500 bg-red-50 dark:bg-red-900/20",
                  )}>
                    <span className="text-[9px] font-bold leading-none text-muted-foreground">
                      {aula.data.substring(0, 5).replace(".", "/")}
                    </span>
                  </div>
                </div>

                {/* Card */}
                <div className="flex-1 pb-1">
                  <Card className={cn(
                    "transition-all",
                    status === "hoje" && "border-green-400 dark:border-green-600 ring-1 ring-green-400/30",
                    status === "passado" && "opacity-60",
                    aula.tipo === "prova" && "border-red-300 dark:border-red-700/50",
                    aula.tipo === "feriado" && "opacity-50 bg-muted/30",
                  )}>
                    <CardContent className="p-3">
                      <div className="flex items-start gap-2 flex-wrap">
                        {/* Badges */}
                        <span className={cn("text-xs px-1.5 py-0.5 rounded-full font-medium shrink-0", cfg.color)}>
                          {aula.tipo === "online" ? (
                            <span className="flex items-center gap-1"><Wifi className="w-3 h-3" />{cfg.label}</span>
                          ) : cfg.label}
                        </span>
                        {aula.oab && aula.tipo !== "prova" && (
                          <span className="text-xs px-1.5 py-0.5 rounded-full font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 shrink-0">
                            OAB
                          </span>
                        )}
                        {status === "hoje" && (
                          <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 shrink-0">
                            HOJE
                          </span>
                        )}
                        {status === "proximo" && (
                          <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold bg-primary/10 text-primary shrink-0">
                            Em breve
                          </span>
                        )}
                      </div>

                      <h3 className={cn(
                        "font-semibold text-sm mt-1.5",
                        aula.tipo === "feriado" ? "text-muted-foreground" : "text-foreground",
                        aula.tipo === "prova" && "text-red-700 dark:text-red-400 font-bold",
                      )}>
                        {aula.tipo === "prova" && "🎓 "}{aula.titulo}
                      </h3>

                      {aula.descricao && (
                        <p className="text-xs text-muted-foreground mt-0.5">{aula.descricao}</p>
                      )}

                      {/* Peça info */}
                      {aula.pecaNum && pecaInfo && (
                        <div className="mt-2">
                          <button
                            onClick={() => setExpandedPeca(isExpanded ? null : aula.pecaNum!)}
                            className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 font-medium transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Peça {aula.pecaNum}: {aula.peca}
                            {isExpanded
                              ? <ChevronUp className="w-3 h-3" />
                              : <ChevronDown className="w-3 h-3" />}
                          </button>

                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden mt-2"
                              >
                                <div className="bg-muted/50 rounded-lg p-3 space-y-2">
                                  <div className="flex items-start gap-2">
                                    <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                                    <p className="text-xs text-foreground">{pecaInfo.dica}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs font-semibold text-muted-foreground mb-1">Base legal:</p>
                                    <div className="flex flex-wrap gap-1">
                                      {pecaInfo.artigos.map(art => (
                                        <span key={art}
                                          className="text-xs px-1.5 py-0.5 bg-primary/10 text-primary rounded font-medium">
                                          {art}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Resumo */}
      <Card className="border-primary/20">
        <CardContent className="p-4">
          <h3 className="font-semibold text-sm text-foreground mb-3">📋 Resumo das Peças do Semestre</h3>
          <div className="space-y-1.5">
            {AULAS.filter(a => a.pecaNum).map(a => (
              <div key={a.pecaNum} className="flex items-center gap-2 text-xs">
                <span className="w-5 h-5 rounded-full bg-primary/10 text-primary font-bold text-center flex items-center justify-center shrink-0">
                  {a.pecaNum}
                </span>
                <span className="text-muted-foreground flex-1">{a.peca}</span>
                {a.oab && (
                  <span className="text-xs text-amber-600 font-medium shrink-0">OAB</span>
                )}
                <span className="text-muted-foreground shrink-0">{a.data}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
