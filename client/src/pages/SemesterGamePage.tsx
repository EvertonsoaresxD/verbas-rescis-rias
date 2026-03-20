import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays, Trophy, Star, Lock, CheckCircle2, PlayCircle, BookOpen,
  ChevronDown, ChevronUp, Zap, Target, Award, RotateCcw, ArrowRight,
  AlertCircle, Wifi, Clock, FileText, GraduationCap, Shield, Sparkles,
  X, CheckCheck, XCircle, Brain, Flame, Medal
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useGame } from "@/lib/gameContext";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

type QuizOption = { id: string; text: string };
type QuizQuestion = {
  id: string;
  question: string;
  options: QuizOption[];
  correctId: string;
  explanation: string;
  legalBasis: string;
  xp: number;
  type: "legal" | "rito" | "peca" | "oab";
};

type AulaType = "aula" | "online" | "feriado" | "prova";
type AulaTag = "OAB" | "HOJE";

type Aula = {
  id: string;
  date: string; // DD/MM
  tipo: AulaType;
  tag?: AulaTag;
  titulo: string;
  subtitulo: string;
  pecaNum?: number;
  pecaTitulo?: string;
  dica: string;
  baseLegal: string[];
  quiz: QuizQuestion[];
  xpReward: number;
  badgeId?: string;
};

// ─── Semester Data ─────────────────────────────────────────────────────────────

const SEMESTER: Aula[] = [
  {
    id: "aula-01",
    date: "13/03",
    tipo: "aula",
    tag: "HOJE",
    titulo: "Cálculo de Verbas Rescisórias",
    subtitulo: "Cálculo de Verbas de Rescisão Contratual. Problema Prático",
    dica: "As verbas rescisórias variam conforme o tipo de rescisão. Estude as 6 modalidades: sem justa causa, com justa causa, pedido de demissão, rescisão indireta, acordo e prazo determinado.",
    baseLegal: ["Art. 477, CLT", "Art. 487, CLT", "Art. 18, Lei 8.036/90", "Art. 7°, XVII, CF/88"],
    xpReward: 80,
    quiz: [
      {
        id: "q1",
        question: "Na dispensa SEM justa causa, quais são as verbas obrigatórias do empregador?",
        options: [
          { id: "a", text: "Saldo salário + Aviso Prévio + Férias + 1/3 + 13º + Multa 40% FGTS" },
          { id: "b", text: "Apenas saldo de salário e férias vencidas" },
          { id: "c", text: "Saldo salário + Férias + 13º (sem aviso prévio e sem FGTS)" },
          { id: "d", text: "Somente aviso prévio indenizado" },
        ],
        correctId: "a",
        explanation: "Na dispensa sem justa causa o empregado tem direito ao pacote completo: saldo de salário, aviso prévio indenizado (ou trabalhado), férias vencidas e proporcionais + 1/3, 13º proporcional e multa de 40% sobre o FGTS.",
        legalBasis: "Art. 477, 487 CLT; Art. 18 §1° Lei 8.036/90",
        xp: 25,
        type: "legal",
      },
      {
        id: "q2",
        question: "O limite do rito sumaríssimo na Justiça do Trabalho é de:",
        options: [
          { id: "a", text: "20 salários mínimos" },
          { id: "b", text: "40 salários mínimos (R$ 60.720 em 2026)" },
          { id: "c", text: "60 salários mínimos" },
          { id: "d", text: "Não há limite de valor" },
        ],
        correctId: "b",
        explanation: "O rito sumaríssimo aplica-se a causas que não excedam 40 salários mínimos (art. 852-A, CLT). Com SM de R$ 1.518 em 2026, o limite é R$ 60.720. Acima disso: rito ordinário.",
        legalBasis: "Art. 852-A, CLT",
        xp: 20,
        type: "rito",
      },
      {
        id: "q3",
        question: "O Art. 467 da CLT trata das parcelas incontroversas. O que acontece se não forem pagas na audiência?",
        options: [
          { id: "a", text: "Nada, são pagas normalmente depois" },
          { id: "b", text: "Acréscimo de 50% sobre o valor não pago" },
          { id: "c", text: "Multa de 10% ao mês" },
          { id: "d", text: "Suspensão do processo" },
        ],
        correctId: "b",
        explanation: "O Art. 467 CLT determina que o empregador que não pagar as parcelas incontroversas na data da audiência fica sujeito a pagar mais 50% sobre esses valores como sanção.",
        legalBasis: "Art. 467, CLT",
        xp: 20,
        type: "legal",
      },
    ],
  },
  {
    id: "aula-02",
    date: "20/03",
    tipo: "aula",
    titulo: "Petição Inicial — Procedimento Sumaríssimo",
    subtitulo: "Elaboração de peça processual",
    pecaNum: 1,
    pecaTitulo: "Petição Inicial — Rito Sumaríssimo",
    dica: "No sumaríssimo o pedido deve ser certo ou determinado e indicar o valor correspondente (art. 852-B, I, CLT). Após a Reforma (Lei 13.467/17), o art. 840, §1°, CLT também passou a exigir indicação de valor no rito ordinário. Não cabe reconvenção nem intervenção de terceiros (art. 852-B, §1°, CLT). Audiência é una (art. 852-C, CLT).",
    baseLegal: ["Art. 852-A ao 852-I, CLT", "Art. 840, §1° e §3°, CLT (Lei 13.467/17)", "Art. 847, CLT"],
    xpReward: 90,
    badgeId: "peca_inicial",
    quiz: [
      {
        id: "q1",
        question: "No rito sumaríssimo, a petição inicial precisa ter pedidos:",
        options: [
          { id: "a", text: "Genéricos, que serão quantificados na instrução" },
          { id: "b", text: "Líquidos — com valor certo e determinado" },
          { id: "c", text: "Apenas o pedido de reintegração" },
          { id: "d", text: "Ilíquidos com mera estimativa" },
        ],
        correctId: "b",
        explanation: "Art. 852-B, I, CLT: no rito sumaríssimo, o pedido deve ser certo ou determinado e indicar o valor correspondente. Pedidos sem valor determinado levam à extinção sem mérito (art. 852-B, §1°, CLT). Nota: após a Reforma (Lei 13.467/17), o art. 840, §1°, CLT também exige indicação de valor no rito ordinário, salvo impossibilidade material de calcular.",
        legalBasis: "Art. 852-B, I e §1°, CLT; Art. 840, §1°, CLT (Lei 13.467/17)",
        xp: 25,
        type: "peca",
      },
      {
        id: "q2",
        question: "Qual o prazo para o réu apresentar defesa no rito sumaríssimo?",
        options: [
          { id: "a", text: "15 dias corridos após a notificação" },
          { id: "b", text: "5 dias úteis antes da audiência" },
          { id: "c", text: "20 minutos na própria audiência única — defesa oral ou escrita" },
          { id: "d", text: "30 dias após a citação" },
        ],
        correctId: "c",
        explanation: "No rito sumaríssimo, toda instrução e julgamento ocorrem em audiência una (art. 852-C, CLT). O reclamado tem 20 minutos para aduzir defesa oralmente na audiência (art. 847, CLT). Não há prazo anterior de defesa como no processo civil — a contestação é apresentada na audiência, oral ou por escrito.",
        legalBasis: "Art. 847 e 852-C, CLT",
        xp: 20,
        type: "peca",
      },
      {
        id: "q3",
        question: "É possível reconvenção no rito sumaríssimo trabalhista?",
        options: [
          { id: "a", text: "Sim, como no processo civil" },
          { id: "b", text: "Não — é expressamente vedada" },
          { id: "c", text: "Só se o valor for menor que 20 SM" },
          { id: "d", text: "Depende do juízo" },
        ],
        correctId: "b",
        explanation: "Art. 852-B, §1°, CLT: no rito sumaríssimo não são admitidas reconvenção, nem intervenção de terceiros. A simplicidade e rapidez do rito são incompatíveis com essas figuras processuais.",
        legalBasis: "Art. 852-B §1°, CLT",
        xp: 20,
        type: "peca",
      },
    ],
  },
  {
    id: "aula-03",
    date: "27/03",
    tipo: "online",
    titulo: "Petição Inicial — Procedimento Ordinário",
    subtitulo: "Elaboração de peça processual — Aula Online",
    pecaNum: 2,
    pecaTitulo: "Petição Inicial — Rito Ordinário",
    dica: "Atenção: a Reforma Trabalhista (Lei 13.467/17) alterou o art. 840, §1°, CLT — pedidos devem ser certos, determinados e com indicação de valor, inclusive no rito ordinário. Pedido ilíquido ainda é admitido excepcionalmente quando for materialmente impossível calcular (ex.: danos morais, equiparação salarial). Estrutura: endereçamento → qualificação → fatos → fundamentos → pedidos com valores → valor da causa.",
    baseLegal: ["Art. 840, §1° e §3°, CLT (Lei 13.467/17)", "Art. 769, CLT", "Art. 324, §1°, CPC (subsidiário)"],
    xpReward: 85,
    quiz: [
      {
        id: "q1",
        question: "Após a Reforma Trabalhista (Lei 13.467/17), como devem ser os pedidos na petição inicial trabalhista?",
        options: [
          { id: "a", text: "Sempre genéricos — a liquidez só é exigida no sumaríssimo" },
          { id: "b", text: "Em regra, certos, determinados e com indicação de valor; ilíquidos apenas quando impossível calcular" },
          { id: "c", text: "Só verbais na audiência" },
          { id: "d", text: "Sem valor — o juiz arbitra depois" },
        ],
        correctId: "b",
        explanation: "A Lei 13.467/17 alterou o art. 840, §1°, CLT: os pedidos devem ser certos, determinados e com indicação do valor, mesmo no rito ordinário. O §3° prevê extinção sem mérito para pedidos que descumpram isso. Pedido ilíquido ainda é admitido excepcionalmente — ex.: danos morais (impossível calcular previamente), equiparação salarial (valor do paradigma desconhecido). Posição doutrinária majoritária e do TST, compatível com art. 324, §1°, CPC.",
        legalBasis: "Art. 840, §1° e §3°, CLT (Lei 13.467/17); Art. 324, §1°, CPC",
        xp: 25,
        type: "peca",
      },
      {
        id: "q2",
        question: "Quando a petição trabalhista pode ser feita verbalmente (reclamação verbal)?",
        options: [
          { id: "a", text: "Nunca, sempre deve ser escrita" },
          { id: "b", text: "Quando o reclamante não tem advogado e comparece pessoalmente na secretaria" },
          { id: "c", text: "Apenas para empregados domésticos" },
          { id: "d", text: "Somente em audiências de conciliação prévia" },
        ],
        correctId: "b",
        explanation: "Art. 840 CLT permite a reclamação verbal perante o distribuidor, que a reduzirá a termo. É o jus postulandi — o empregado pode atuar sem advogado na Justiça do Trabalho (art. 791 CLT).",
        legalBasis: "Art. 840 e 791, CLT",
        xp: 20,
        type: "peca",
      },
      {
        id: "q3",
        question: "Qual é o prazo prescricional para ajuizar reclamação trabalhista após demissão?",
        options: [
          { id: "a", text: "1 ano, para reclamar créditos dos últimos 5 anos" },
          { id: "b", text: "2 anos, para reclamar créditos dos últimos 5 anos" },
          { id: "c", text: "5 anos para qualquer crédito" },
          { id: "d", text: "30 dias" },
        ],
        correctId: "b",
        explanation: "Art. 7°, XXIX, CF/88: prescrição bienal (2 anos após extinção do contrato) para ajuizar a ação, podendo reclamar créditos dos últimos 5 anos do contrato (prescrição quinquenal durante a vigência).",
        legalBasis: "Art. 7°, XXIX, CF/88; Súmula 308, TST",
        xp: 25,
        type: "legal",
      },
    ],
  },
  {
    id: "aula-04",
    date: "03/04",
    tipo: "feriado",
    titulo: "Feriado de Páscoa",
    subtitulo: "Sem aula",
    dica: "Aproveite para revisar as peças 1 e 2 e reforçar os fundamentos do rito sumaríssimo.",
    baseLegal: [],
    xpReward: 0,
    quiz: [],
  },
  {
    id: "aula-05",
    date: "10/04",
    tipo: "aula",
    tag: "OAB" as AulaTag,
    titulo: "Petição Inicial — Danos Morais / Acidente de Trabalho",
    subtitulo: "Elaboração de peça processual nos moldes do Exame da OAB",
    pecaNum: 3,
    pecaTitulo: "Petição Inicial — Indenização por Danos Morais (Acidente de Trabalho)",
    dica: "Na OAB: identifique o rito (ordinário, pois danos morais são ilíquidos), fundamente na responsabilidade civil do empregador (culpa ou risco), peça indenização por dano moral + material + lucros cessantes se cabível.",
    baseLegal: ["Art. 7°, XXVIII, CF/88", "Art. 186 e 927, CC", "Art. 19 a 23, Lei 8.213/91", "Súmula 736, STF"],
    xpReward: 120,
    badgeId: "especialista_danos",
    quiz: [
      {
        id: "q1",
        question: "Qual o fundamento constitucional para indenização por acidente de trabalho?",
        options: [
          { id: "a", text: "Art. 5°, X, CF/88 (intimidade e honra)" },
          { id: "b", text: "Art. 7°, XXVIII, CF/88 (seguro contra acidentes + indenização por dolo ou culpa)" },
          { id: "c", text: "Art. 196, CF/88 (direito à saúde)" },
          { id: "d", text: "Art. 6°, CF/88 (direitos sociais)" },
        ],
        correctId: "b",
        explanation: "Art. 7°, XXVIII, CF/88: além do seguro acidentário (INSS), o empregador responde por indenização civil quando age com dolo ou culpa. A Súmula 736 do STF confirmou a competência da Justiça do Trabalho para essas ações.",
        legalBasis: "Art. 7°, XXVIII, CF/88; Súmula 736, STF",
        xp: 30,
        type: "oab",
      },
      {
        id: "q2",
        question: "Na responsabilidade por acidente de trabalho, o STJ adota qual teoria para atividades de risco?",
        options: [
          { id: "a", text: "Responsabilidade subjetiva (necessita provar culpa)" },
          { id: "b", text: "Responsabilidade objetiva (risco da atividade, independe de culpa)" },
          { id: "c", text: "Responsabilidade solidária do Estado" },
          { id: "d", text: "Não há responsabilidade civil do empregador" },
        ],
        correctId: "b",
        explanation: "Para atividades de risco acentuado (art. 927, parágrafo único, CC), aplica-se responsabilidade objetiva. O empregado não precisa provar culpa — basta o dano e o nexo causal com a atividade. Tema 932 do STJ.",
        legalBasis: "Art. 927, parágrafo único, CC; Tema 932, STJ",
        xp: 30,
        type: "oab",
      },
      {
        id: "q3",
        question: "Quais espécies de dano podem ser pleiteadas em acidente de trabalho?",
        options: [
          { id: "a", text: "Apenas dano moral" },
          { id: "b", text: "Dano moral, dano material (emergente + lucros cessantes) e dano estético" },
          { id: "c", text: "Somente dano material" },
          { id: "d", text: "Dano moral e pensão mensal apenas" },
        ],
        correctId: "b",
        explanation: "É cabível a cumulação de dano moral + dano material (dano emergente: despesas médicas; lucros cessantes: salários futuros perdidos) + dano estético quando há deformidade física. Súmula 387, STJ: dano moral e estético são cumuláveis.",
        legalBasis: "Súmula 387, STJ; Art. 949 e 950, CC",
        xp: 25,
        type: "oab",
      },
    ],
  },
  {
    id: "aula-06",
    date: "17/04",
    tipo: "feriado",
    titulo: "Feriado Municipal de Taquara",
    subtitulo: "Sem aula",
    dica: "Revise os fundamentos de responsabilidade civil aplicada ao Direito do Trabalho.",
    baseLegal: [],
    xpReward: 0,
    quiz: [],
  },
  {
    id: "aula-07",
    date: "24/04",
    tipo: "aula",
    tag: "OAB" as AulaTag,
    titulo: "Petição Inicial — Danos Morais / Assédio Moral",
    subtitulo: "Elaboração de peça processual nos moldes do Exame da OAB",
    pecaNum: 4,
    pecaTitulo: "Petição Inicial — Indenização por Danos Morais (Assédio Moral)",
    dica: "Assédio moral: conduta abusiva repetida, que degrada a dignidade do trabalhador. Diferencie do mero estresse laboral. Prove: frequência, testemunhas, documentos. Peça dano moral + possível rescisão indireta.",
    baseLegal: ["Art. 483, CLT (rescisão indireta)", "Art. 186 e 927, CC", "Art. 1°, III e Art. 5°, X, CF/88", "Súmula 31, TRT4"],
    xpReward: 120,
    badgeId: "defensor_dignidade",
    quiz: [
      {
        id: "q1",
        question: "Assédio moral no trabalho caracteriza-se por:",
        options: [
          { id: "a", text: "Um único episódio de grosseria do chefe" },
          { id: "b", text: "Conduta abusiva repetitiva que visa humilhar, constranger ou degradar a vítima" },
          { id: "c", text: "Qualquer conflito entre empregado e empregador" },
          { id: "d", text: "Pressão por metas de vendas" },
        ],
        correctId: "b",
        explanation: "O assédio moral exige reiteração: são condutas sistêmicas, não um episódio isolado. Deve haver intenção de humilhar/excluir e impacto na saúde psíquica da vítima. Um ato isolado pode gerar dano moral, mas não configura assédio moral.",
        legalBasis: "Conceito doutrinário e TST; Art. 186, CC",
        xp: 25,
        type: "oab",
      },
      {
        id: "q2",
        question: "O assédio moral pode fundamentar qual pedido na reclamação trabalhista, além de indenização?",
        options: [
          { id: "a", text: "Nenhum outro — só indenização" },
          { id: "b", text: "Rescisão indireta do contrato (art. 483, CLT)" },
          { id: "c", text: "Reintegração automática" },
          { id: "d", text: "Suspensão do contrato" },
        ],
        correctId: "b",
        explanation: "Quando o assédio moral configura falta grave do empregador, o empregado pode pleitear a rescisão indireta (art. 483, 'd', CLT — rigor excessivo). Nesse caso, recebe todas as verbas da dispensa sem justa causa + indenização por danos morais.",
        legalBasis: "Art. 483, 'd', CLT",
        xp: 30,
        type: "oab",
      },
      {
        id: "q3",
        question: "Na peça OAB sobre assédio moral, qual tribunal é competente?",
        options: [
          { id: "a", text: "Justiça Estadual Cível" },
          { id: "b", text: "Justiça do Trabalho — competência fixada pelo art. 114, VI, CF/88" },
          { id: "c", text: "Juizado Especial Cível" },
          { id: "d", text: "Vara de Família e Sucessões" },
        ],
        correctId: "b",
        explanation: "EC 45/2004 ampliou a competência da Justiça do Trabalho para ações de indenização por danos morais decorrentes da relação de trabalho (art. 114, VI, CF/88). Súmula Vinculante 22, STF confirma essa competência.",
        legalBasis: "Art. 114, VI, CF/88; SV 22, STF",
        xp: 25,
        type: "oab",
      },
    ],
  },
  {
    id: "aula-08",
    date: "01/05",
    tipo: "feriado",
    titulo: "Feriado — Dia do Trabalhador",
    subtitulo: "🎉 Dia Nacional do Trabalho",
    dica: "Data histórica: em 1886, operários de Chicago entraram em greve por jornada de 8h. O Dia do Trabalhador é símbolo da luta pelos direitos que você estuda hoje.",
    baseLegal: [],
    xpReward: 10,
    quiz: [],
  },
  {
    id: "aula-09",
    date: "08/05",
    tipo: "aula",
    titulo: "Petição — Exceção de Incompetência em Razão do Lugar",
    subtitulo: "Elaboração de peça processual",
    pecaNum: 5,
    pecaTitulo: "Exceção de Incompetência em Razão do Lugar",
    dica: "ATENÇÃO — mudança importante pós-Reforma! O art. 800, CLT (Lei 13.467/17) alterou completamente o procedimento: a exceção deve ser apresentada em até 5 dias a contar do recebimento da notificação, por petição apartada, ANTES da audiência (não mais na audiência). O TST fixou que o prazo é preclusivo. A regra geral de competência é o local da prestação dos serviços (art. 651, CLT).",
    baseLegal: ["Art. 651, CLT", "Art. 800, CLT (nova redação — Lei 13.467/17)", "TST, SDI-2, CC 10467-93.2019.5.13.0013"],
    xpReward: 90,
    quiz: [
      {
        id: "q1",
        question: "Qual o critério principal de competência territorial na Justiça do Trabalho?",
        options: [
          { id: "a", text: "Domicílio do empregador" },
          { id: "b", text: "Local da celebração do contrato" },
          { id: "c", text: "Local da prestação dos serviços" },
          { id: "d", text: "Domicílio do empregado" },
        ],
        correctId: "c",
        explanation: "Art. 651, CLT: a competência é da Vara do Trabalho do local onde o empregado prestava serviços. O domicílio do empregador e o local de celebração do contrato são critérios subsidiários.",
        legalBasis: "Art. 651, CLT",
        xp: 20,
        type: "peca",
      },
      {
        id: "q2",
        question: "Após a Reforma Trabalhista, quando deve ser oposta a exceção de incompetência territorial?",
        options: [
          { id: "a", text: "Na própria audiência, antes de qualquer outra defesa" },
          { id: "b", text: "Em até 5 dias do recebimento da notificação, por petição apartada, antes da audiência" },
          { id: "c", text: "Em qualquer fase do processo" },
          { id: "d", text: "Somente em recurso ordinário" },
        ],
        correctId: "b",
        explanation: "A Lei 13.467/17 reformulou integralmente o art. 800, CLT: a exceção de incompetência territorial deve ser apresentada em até 5 dias a contar da notificação inicial, por petição apartada, ANTES da audiência. Antes da Reforma, era arguida na própria audiência. O TST (SDI-2, CC 10467-93.2019.5.13.0013) fixou que o prazo é preclusivo — não arguida no prazo, a competência prorroga-se definitivamente.",
        legalBasis: "Art. 800, CLT (Lei 13.467/17); TST, SDI-2, CC 10467-93.2019.5.13.0013",
        xp: 25,
        type: "peca",
      },
      {
        id: "q3",
        question: "O empregado viajante (vendedor externo) pode ajuizar reclamação onde?",
        options: [
          { id: "a", text: "Apenas no local da sede da empresa" },
          { id: "b", text: "No domicílio do empregado (art. 651 §1°)" },
          { id: "c", text: "Em qualquer cidade do Brasil" },
          { id: "d", text: "No local do último serviço prestado" },
        ],
        correctId: "b",
        explanation: "Art. 651, §3°, CLT: tratando-se de empregado agente ou viajante comercial, é competente a Vara do Trabalho da localidade em que a empresa tenha agência ou filial e a esta o empregado esteja subordinado, ou, na sua falta, a localidade do domicílio do empregado.",
        legalBasis: "Art. 651, §3°, CLT",
        xp: 20,
        type: "peca",
      },
    ],
  },
  {
    id: "aula-10",
    date: "15/05",
    tipo: "aula",
    tag: "OAB" as AulaTag,
    titulo: "Petição — Contestação: Preliminares e Mérito",
    subtitulo: "Elaboração de peça processual nos moldes do Exame da OAB",
    pecaNum: 6,
    pecaTitulo: "Contestação com Preliminares e Mérito",
    dica: "Na OAB a contestação tem estrutura rígida: (1) endereçamento, (2) preliminares processuais (se houver), (3) impugnação do mérito ponto a ponto, (4) pedido final. Preliminares mais cobradas: ilegitimidade, prescrição, incompetência.",
    baseLegal: ["Art. 847, CLT", "Art. 336 e 337, CPC (subsidiário)", "Art. 769, CLT", "Súmula 212, TST"],
    xpReward: 130,
    badgeId: "mestre_contestacao",
    quiz: [
      {
        id: "q1",
        question: "Qual a ordem correta em uma contestação trabalhista?",
        options: [
          { id: "a", text: "Mérito → Preliminares → Pedido" },
          { id: "b", text: "Preliminares processuais → Contestação do mérito → Pedido de improcedência" },
          { id: "c", text: "Pedido → Fatos → Fundamentos" },
          { id: "d", text: "Mérito apenas, sem preliminares" },
        ],
        correctId: "b",
        explanation: "As preliminares são arguidas antes do mérito (art. 337, CPC aplicado subsidiariamente). Ordem: endereçamento → qualificação → preliminares (se houver) → impugnação fática e jurídica ponto a ponto → pedido de improcedência.",
        legalBasis: "Art. 337, CPC; Art. 769, CLT",
        xp: 25,
        type: "oab",
      },
      {
        id: "q2",
        question: "Na Justiça do Trabalho, qual é a regra sobre o ônus da prova?",
        options: [
          { id: "a", text: "Sempre do empregado provar os fatos constitutivos" },
          { id: "b", text: "Empregado prova fatos constitutivos; empregador prova extinção, modificação ou impedimento" },
          { id: "c", text: "Sempre do empregador" },
          { id: "d", text: "Não há regra — é discricionário do juiz" },
        ],
        correctId: "b",
        explanation: "Regra geral: quem alega deve provar. O empregado prova os fatos constitutivos do direito (ex: horas extras, acidente). O empregador prova fatos extintivos (pagamento) ou modificativos (justa causa). Súmula 212 TST: dispensa sem justa causa — ônus do empregador provar.",
        legalBasis: "Art. 818, CLT; Súmula 212, TST",
        xp: 30,
        type: "oab",
      },
      {
        id: "q3",
        question: "A contestação trabalhista pode trazer documentos? Quando?",
        options: [
          { id: "a", text: "Nunca — documentos só na inicial" },
          { id: "b", text: "Sim — na audiência de instrução junto com a contestação" },
          { id: "c", text: "Somente após a sentença" },
          { id: "d", text: "Apenas em recurso" },
        ],
        correctId: "b",
        explanation: "O réu apresenta contestação e documentos na audiência. Art. 845 CLT: na audiência, o reclamado poderá aduzir razões finais e juntar documentos. A preclusão pro judicato impede juntada posterior de documentos que deveriam ter sido juntados na defesa.",
        legalBasis: "Art. 845 e 847, CLT",
        xp: 20,
        type: "oab",
      },
    ],
  },
  {
    id: "aula-11",
    date: "22/05",
    tipo: "prova",
    titulo: "🎓 PROVA DO GRAU 1",
    subtitulo: "Elaboração de peça nos moldes do Exame da OAB",
    dica: "Revisão completa: Peças 1 a 6. Domine: rito sumaríssimo vs ordinário, petição inicial de danos morais (acidente + assédio), contestação com preliminares, exceção de incompetência.",
    baseLegal: ["Peças 1 a 6 do semestre"],
    xpReward: 200,
    badgeId: "aprovado_grau1",
    quiz: [
      {
        id: "q1",
        question: "Você recebeu um caso: empregado dispensado sem justa causa, salário R$ 2.000, contrato de 1 ano. Valor total calculado: R$ 8.500. Qual rito?",
        options: [
          { id: "a", text: "Rito ordinário (valor acima de 20 SM)" },
          { id: "b", text: "Rito sumaríssimo (valor abaixo de 40 SM = R$ 60.720)" },
          { id: "c", text: "Procedimento especial de execução" },
          { id: "d", text: "Jurisdição voluntária" },
        ],
        correctId: "b",
        explanation: "R$ 8.500 < R$ 60.720 (40 × R$ 1.518). Aplica-se o rito sumaríssimo. A petição deve ter pedidos líquidos, não cabe reconvenção e a audiência é una.",
        legalBasis: "Art. 852-A, CLT",
        xp: 40,
        type: "rito",
      },
      {
        id: "q2",
        question: "Empregado sofreu acidente de trabalho por negligência do empregador. O embasamento correto da peça é:",
        options: [
          { id: "a", text: "Art. 37 CF (responsabilidade do Estado)" },
          { id: "b", text: "Art. 7°, XXVIII CF + Art. 186/927 CC + competência art. 114 CF" },
          { id: "c", text: "Código de Defesa do Consumidor" },
          { id: "d", text: "Lei 8.080/90 (saúde pública)" },
        ],
        correctId: "b",
        explanation: "A fundamentação clássica de danos morais por acidente de trabalho: Art. 7°, XXVIII CF (direito à indenização); Art. 186 CC (ato ilícito) ou 927 parágrafo único (risco da atividade); Art. 114, VI CF (competência JT); Súmula 736 STF.",
        legalBasis: "Art. 7°, XXVIII, CF; Art. 186, CC; Art. 114, VI, CF",
        xp: 40,
        type: "oab",
      },
      {
        id: "q3",
        question: "Na Prova do Grau 1 (OAB), qual elemento NÃO pode faltar na petição trabalhista?",
        options: [
          { id: "a", text: "Valor da causa" },
          { id: "b", text: "Requerimento de assistência judiciária gratuita automático" },
          { id: "c", text: "Listagem de precedentes internacionais da OIT" },
          { id: "d", text: "Menção ao Código Penal" },
        ],
        correctId: "a",
        explanation: "O valor da causa é elemento obrigatório de qualquer petição inicial (art. 840 CLT + art. 319, V, CPC). A ausência pode ensejar extinção. Na OAB, a falta do valor da causa gera pontuação zero na estrutura formal.",
        legalBasis: "Art. 840, CLT; Art. 319, V, CPC",
        xp: 35,
        type: "oab",
      },
    ],
  },
  {
    id: "aula-12",
    date: "29/05",
    tipo: "aula",
    titulo: "Recurso Ordinário",
    subtitulo: "Elaboração de peça processual",
    pecaNum: 7,
    pecaTitulo: "Recurso Ordinário",
    dica: "O Recurso Ordinário é o recurso padrão contra sentenças de mérito na Justiça do Trabalho. Prazo: 8 dias. Depósito recursal obrigatório para o empregador (garante execução). Efeito: apenas devolutivo.",
    baseLegal: ["Art. 895, CLT", "Art. 899, CLT", "Súmula 128, TST", "IN 39/2016, TST"],
    xpReward: 110,
    quiz: [
      {
        id: "q1",
        question: "Qual o prazo para interpor Recurso Ordinário na Justiça do Trabalho?",
        options: [
          { id: "a", text: "15 dias úteis" },
          { id: "b", text: "8 dias" },
          { id: "c", text: "30 dias corridos" },
          { id: "d", text: "10 dias úteis" },
        ],
        correctId: "b",
        explanation: "Art. 895, CLT: o prazo do Recurso Ordinário é de 8 dias, corridos, contados da publicação da sentença em ata de audiência ou da intimação das partes. Não se aplica a contagem em dias úteis do CPC (art. 775 CLT).",
        legalBasis: "Art. 895, CLT",
        xp: 20,
        type: "peca",
      },
      {
        id: "q2",
        question: "O depósito recursal no recurso ordinário é exigido de:",
        options: [
          { id: "a", text: "Apenas do empregado" },
          { id: "b", text: "Do empregador-recorrente (garante a execução)" },
          { id: "c", text: "De ambas as partes" },
          { id: "d", text: "Não existe depósito recursal na Justiça do Trabalho" },
        ],
        correctId: "b",
        explanation: "Art. 899, CLT: o depósito recursal é exigido do empregador como pressuposto de admissibilidade do recurso, funcionando como garantia da futura execução. O empregado está dispensado. Valor fixado pelo TST periodicamente.",
        legalBasis: "Art. 899, CLT; Súmula 128, TST",
        xp: 25,
        type: "peca",
      },
      {
        id: "q3",
        question: "O Recurso Ordinário tem efeito suspensivo automático?",
        options: [
          { id: "a", text: "Sim, como no processo civil" },
          { id: "b", text: "Não — tem apenas efeito devolutivo" },
          { id: "c", text: "Apenas quando o empregador pede expressamente" },
          { id: "d", text: "Sim, mas somente para valores acima de 100 SM" },
        ],
        correctId: "b",
        explanation: "Art. 899, caput, CLT: os recursos no processo trabalhista têm apenas efeito devolutivo, salvo situações excepcionais. A sentença pode ser executada provisoriamente mesmo pendente recurso, o que reforça a proteção do crédito do trabalhador.",
        legalBasis: "Art. 899, CLT",
        xp: 20,
        type: "peca",
      },
    ],
  },
  {
    id: "aula-13",
    date: "05/06",
    tipo: "online",
    titulo: "Agravo de Instrumento",
    subtitulo: "Elaboração de peça processual — Aula Online",
    pecaNum: 8,
    pecaTitulo: "Agravo de Instrumento",
    dica: "O Agravo de Instrumento na JT tem função específica: destrancar recurso que foi negado seguimento pelo juízo a quo. Prazo: 8 dias. Não tem depósito recursal próprio (mantém o do recurso trancado).",
    baseLegal: ["Art. 897, 'b', CLT", "Art. 899, §7°, CLT", "Súmula 422, TST"],
    xpReward: 100,
    quiz: [
      {
        id: "q1",
        question: "Para que serve o Agravo de Instrumento na Justiça do Trabalho?",
        options: [
          { id: "a", text: "Recurso contra decisão interlocutória no curso do processo" },
          { id: "b", text: "Destrancar recurso ao qual foi negado seguimento pelo juízo de origem" },
          { id: "c", text: "Impugnar a sentença de mérito" },
          { id: "d", text: "Questionar a competência territorial" },
        ],
        correctId: "b",
        explanation: "Art. 897, 'b', CLT: o Agravo de Instrumento serve para destrancar recurso ao qual foi negado seguimento. Ex: o TRT nega seguimento ao Recurso de Revista por ausência de transcendência — a parte agrava de instrumento para o TST.",
        legalBasis: "Art. 897, 'b', CLT",
        xp: 25,
        type: "peca",
      },
      {
        id: "q2",
        question: "Qual o prazo do Agravo de Instrumento trabalhista?",
        options: [
          { id: "a", text: "15 dias" },
          { id: "b", text: "8 dias" },
          { id: "c", text: "5 dias úteis" },
          { id: "d", text: "30 dias" },
        ],
        correctId: "b",
        explanation: "Art. 897, §4°, CLT: o prazo do Agravo de Instrumento é de 8 dias, contados da intimação da decisão que negou seguimento. Segue o mesmo prazo dos demais recursos trabalhistas.",
        legalBasis: "Art. 897, §4°, CLT",
        xp: 20,
        type: "peca",
      },
      {
        id: "q3",
        question: "É necessário formar instrumento (traslado de peças) no Agravo de Instrumento trabalhista eletrônico?",
        options: [
          { id: "a", text: "Sim, sempre — cópias físicas obrigatórias" },
          { id: "b", text: "Não no processo eletrônico — os autos digitais dispensam o traslado físico" },
          { id: "c", text: "Apenas quando o TRT exigir" },
          { id: "d", text: "Apenas em processos acima de 100 SM" },
        ],
        correctId: "b",
        explanation: "No processo eletrônico (PJe), o traslado físico de peças é dispensado, pois os autos são integralmente digitais. O agravo é interposto nos próprios autos eletrônicos. Súmula 422, TST trata da formação do instrumento no agravo.",
        legalBasis: "Súmula 422, TST; Lei 11.419/2006",
        xp: 20,
        type: "peca",
      },
    ],
  },
  {
    id: "aula-14",
    date: "12/06",
    tipo: "aula",
    titulo: "Embargos à Penhora",
    subtitulo: "Elaboração de peça processual",
    pecaNum: 9,
    pecaTitulo: "Embargos à Penhora",
    dica: "Embargos à penhora são usados na fase de execução para questionar a constrição judicial (penhora). Atacam o ato expropriatório, não o título (sentença). Prazo: 5 dias após a penhora.",
    baseLegal: ["Art. 884, CLT", "Art. 914, CPC (subsidiário)", "Art. 769, CLT"],
    xpReward: 100,
    quiz: [
      {
        id: "q1",
        question: "Os Embargos à Penhora visam questionar:",
        options: [
          { id: "a", text: "O mérito da sentença condenatória" },
          { id: "b", text: "O ato de penhora (constrição judicial) — impenhorabilidade, excesso, nulidade" },
          { id: "c", text: "A competência do juízo" },
          { id: "d", text: "A contagem de prazo do recurso" },
        ],
        correctId: "b",
        explanation: "Embargos à penhora atacam o ato constritivo, não o título executivo. São cabíveis para alegar: impenhorabilidade do bem (ex: bem de família), excesso de penhora, nulidade formal do ato. Não se discute o mérito da condenação.",
        legalBasis: "Art. 884, CLT; Art. 914, CPC",
        xp: 25,
        type: "peca",
      },
      {
        id: "q2",
        question: "Qual o prazo para opor Embargos à Penhora na Justiça do Trabalho?",
        options: [
          { id: "a", text: "15 dias" },
          { id: "b", text: "5 dias após a penhora" },
          { id: "c", text: "8 dias" },
          { id: "d", text: "30 dias da citação na execução" },
        ],
        correctId: "b",
        explanation: "Art. 884, CLT: o prazo para opor embargos à execução e embargos à penhora é de 5 dias contados da realização do ato de penhora ou de sua intimação.",
        legalBasis: "Art. 884, CLT",
        xp: 20,
        type: "peca",
      },
      {
        id: "q3",
        question: "O imóvel residencial familiar é penhorável na execução trabalhista?",
        options: [
          { id: "a", text: "Sim, sem exceções" },
          { id: "b", text: "Não — o bem de família é impenhorável (Lei 8.009/90)" },
          { id: "c", text: "Só se o devedor não tiver outros bens" },
          { id: "d", text: "Apenas para dívidas acima de 100 SM" },
        ],
        correctId: "b",
        explanation: "O bem de família (imóvel residencial único) é impenhorável por força da Lei 8.009/90, inclusive nas execuções trabalhistas. Exceção: a Lei 8.009 prevê que o devedor de pensão alimentícia pode ter o bem penhorado — e crédito trabalhista tem natureza alimentar (art. 100 CF), mas STJ tem posição divergente.",
        legalBasis: "Lei 8.009/90; Art. 833, I, CPC",
        xp: 20,
        type: "peca",
      },
    ],
  },
  {
    id: "aula-15",
    date: "19/06",
    tipo: "aula",
    tag: "OAB" as AulaTag,
    titulo: "Embargos à Execução",
    subtitulo: "Elaboração de peça processual nos moldes do Exame da OAB",
    pecaNum: 10,
    pecaTitulo: "Embargos à Execução",
    dica: "Embargos à execução são mais amplos: atacam o próprio título executivo (nulidade, excesso de execução, pagamento, prescrição). Diferente dos embargos à penhora, aqui se discute o direito material da execução.",
    baseLegal: ["Art. 884, CLT", "Art. 916, CPC (subsidiário)", "Súmula 114, TST"],
    xpReward: 130,
    badgeId: "especialista_execucao",
    quiz: [
      {
        id: "q1",
        question: "Qual a diferença entre Embargos à Penhora e Embargos à Execução?",
        options: [
          { id: "a", text: "São a mesma peça com nomes diferentes" },
          { id: "b", text: "Embargos à penhora: ato constritivo. Embargos à execução: título executivo/cálculo" },
          { id: "c", text: "Embargos à execução são apenas para o empregado" },
          { id: "d", text: "Embargos à penhora têm prazo maior" },
        ],
        correctId: "b",
        explanation: "Distinção fundamental: Embargos à PENHORA contestam o ato de penhora (impenhorabilidade, excesso, nulidade formal). Embargos à EXECUÇÃO contestam o próprio título ou os cálculos (excesso de execução, nulidade da sentença, pagamento já realizado).",
        legalBasis: "Art. 884, CLT",
        xp: 30,
        type: "oab",
      },
      {
        id: "q2",
        question: "Na OAB, os Embargos à Execução trabalhista são opostos por:",
        options: [
          { id: "a", text: "Qualquer das partes, a qualquer tempo" },
          { id: "b", text: "Pelo executado, no prazo de 5 dias da penhora" },
          { id: "c", text: "Somente pelo empregador" },
          { id: "d", text: "Pelo Ministério Público do Trabalho" },
        ],
        correctId: "b",
        explanation: "Os embargos são instrumentos do executado (devedor). O prazo é de 5 dias contados da realização da penhora (art. 884 CLT). O exequente (credor) pode impugnar os cálculos por simples petição.",
        legalBasis: "Art. 884, CLT",
        xp: 25,
        type: "oab",
      },
      {
        id: "q3",
        question: "Prescrição intercorrente na execução trabalhista: existe?",
        options: [
          { id: "a", text: "Não existe na Justiça do Trabalho" },
          { id: "b", text: "Sim — após a Reforma Trabalhista (Lei 13.467/17) é expressamente prevista" },
          { id: "c", text: "Apenas para créditos de FGTS" },
          { id: "d", text: "Somente para execução fiscal" },
        ],
        correctId: "b",
        explanation: "A Lei 13.467/17 inseriu o art. 11-A na CLT: prescrição intercorrente de 2 anos quando o exequente deixa de cumprir determinação judicial. A Súmula 114 do TST (que proibia a prescrição intercorrente) foi proposta para cancelamento por contradição com o art. 11-A, mas ainda não foi formalmente cancelada por resolução. A IN 41/2018 do TST fixou que o prazo flui a partir do descumprimento de determinação judicial feita após 11/11/2017.",
        legalBasis: "Art. 11-A, CLT (Lei 13.467/17); Súmula 114, TST (cancelamento proposto); IN 41/2018, TST",
        xp: 30,
        type: "oab",
      },
    ],
  },
  {
    id: "aula-16",
    date: "26/06",
    tipo: "online",
    titulo: "Desconsideração da Personalidade Jurídica",
    subtitulo: "Incidente de Desconsideração da Personalidade Jurídica — Aula Online",
    pecaNum: 11,
    pecaTitulo: "Incidente de Desconsideração da Personalidade Jurídica",
    dica: "O art. 855-A, CLT (inserido pela Lei 13.467/17) incorporou o IDPJ ao processo do trabalho via arts. 133-137 do CPC. A teoria aplicável está em DISPUTA ATIVA no TST (Tema 26, afetado em fev/2025 — sem decisão final): maioria dos TRTs e 6ª Turma do TST aplicam a teoria menor (art. 28, §5°, CDC — basta insolvência); 8ª Turma do TST exige teoria maior (art. 50, CC — desvio de finalidade ou confusão patrimonial). Para provas OAB: mencione a teoria menor como predominante, mas registre a divergência pendente.",
    baseLegal: ["Art. 855-A, CLT (Lei 13.467/17)", "Art. 133-137, CPC", "Art. 50, CC (teoria maior)", "Art. 28, §5°, CDC (teoria menor)", "Tema 26, TST (em julgamento — 2025)"],
    xpReward: 120,
    badgeId: "mestre_execucao",
    quiz: [
      {
        id: "q1",
        question: "Qual teoria de desconsideração da PJ predomina na Justiça do Trabalho atualmente?",
        options: [
          { id: "a", text: "Teoria maior (art. 50 CC) — pacificada no TST" },
          { id: "b", text: "Teoria menor (art. 28, §5°, CDC) — predominante nos TRTs e na 6ª Turma do TST, mas com divergência da 8ª Turma; Tema 26 do TST em julgamento" },
          { id: "c", text: "Não se aplica desconsideração na JT" },
          { id: "d", text: "Apenas via ação autônoma, nunca incidental" },
        ],
        correctId: "b",
        explanation: "A matéria não está pacificada. A teoria menor (art. 28, §5°, CDC — basta insolvência) predomina nos TRTs e na 6ª Turma do TST. A 8ª Turma do TST exige a teoria maior (art. 50, CC — desvio de finalidade ou confusão patrimonial). O TST afetou o Tema 26 em fev/2025 para pacificação vinculante — julgamento sem data definida. Para OAB e provas: indique a teoria menor como corrente majoritária.",
        legalBasis: "Art. 855-A, CLT; Art. 50, CC; Art. 28, §5°, CDC; Tema 26, TST (2025)",
        xp: 30,
        type: "peca",
      },
      {
        id: "q2",
        question: "O IDPJ (Incidente de Desconsideração da Personalidade Jurídica) na JT suspende o processo?",
        options: [
          { id: "a", text: "Sim — suspende o processo até resolução do incidente" },
          { id: "b", text: "Não — a execução continua normalmente" },
          { id: "c", text: "Apenas suspende para o sócio incluído" },
          { id: "d", text: "Depende do valor da execução" },
        ],
        correctId: "a",
        explanation: "Art. 855-A, §2°, CLT: a instauração do IDPJ suspende o processo (sem prejuízo de tutela cautelar). O sócio/atingido é citado para defesa em 15 dias (art. 135, CPC). Atenção: na fase de execução, da decisão que acolhe ou rejeita o incidente cabe agravo de petição, independente de garantia do juízo (art. 855-A, §1°, II, CLT). Na fase de cognição, não cabe recurso imediato (art. 855-A, §1°, I, CLT).",
        legalBasis: "Art. 855-A, §1° e §2°, CLT; Art. 135, CPC",
        xp: 25,
        type: "peca",
      },
      {
        id: "q3",
        question: "O ex-sócio que deixou a empresa antes da dívida trabalhista pode ser responsabilizado?",
        options: [
          { id: "a", text: "Nunca — só sócios atuais respondem" },
          { id: "b", text: "Sim, se a saída foi dentro dos 2 anos anteriores à execução (art. 1.032 CC)" },
          { id: "c", text: "Apenas se houve fraude comprovada" },
          { id: "d", text: "Somente para contratos firmados durante sua permanência" },
        ],
        correctId: "b",
        explanation: "Art. 1.032, CC: o sócio retirante responde pelas obrigações existentes antes de sua saída por até 2 anos após a averbação da modificação no registro. O crédito trabalhista existe desde o início do contrato de trabalho. Além disso, o art. 10-A, CLT (inserido pela Lei 13.467/17) trata especificamente da responsabilidade do sócio retirante: ele responde subsidiariamente por 2 anos após a averbação da alteração contratual, pelos débitos trabalhistas contraídos durante o período em que figurou como sócio.",
        legalBasis: "Art. 1.032, CC; Art. 10-A, CLT (Lei 13.467/17)",
        xp: 25,
        type: "peca",
      },
    ],
  },
  {
    id: "aula-17",
    date: "03/07",
    tipo: "prova",
    titulo: "🎓 PROVA DO GRAU 2",
    subtitulo: "Elaboração de peça processual nos moldes do Exame da OAB",
    dica: "Revisão geral: todas as 11 peças. Foco em recursos (RO + AI), execução (embargos à penhora, à execução, IDPJ). Estrutura OAB: endereçamento → qualificação → síntese dos fatos → fundamentação → pedidos → valor da causa.",
    baseLegal: ["Todas as 11 peças do semestre"],
    xpReward: 250,
    badgeId: "aprovado_grau2",
    quiz: [
      {
        id: "q1",
        question: "Você deve elaborar Embargos à Execução. O executado alega excesso. Qual o fundamento?",
        options: [
          { id: "a", text: "Art. 884 CLT + demonstrar que os cálculos ultrapassam o valor devido" },
          { id: "b", text: "Art. 895 CLT (Recurso Ordinário)" },
          { id: "c", text: "Art. 800 CLT (exceção de incompetência)" },
          { id: "d", text: "Súmula 128 TST (depósito recursal)" },
        ],
        correctId: "a",
        explanation: "No excesso de execução (art. 884 + art. 741, III, CPC subsidiário): o executado deve apresentar cálculo alternativo demonstrando o valor que entende correto. Sem isso, os embargos podem ser rejeitados liminarmente.",
        legalBasis: "Art. 884, CLT; Art. 917, III, CPC",
        xp: 50,
        type: "oab",
      },
      {
        id: "q2",
        question: "Para o IDPJ na execução, o requisito mínimo é:",
        options: [
          { id: "a", text: "Prova documental de fraude do sócio" },
          { id: "b", text: "Frustração na execução contra a empresa (insolvência) — teoria menor" },
          { id: "c", text: "Decisão do Ministério Público do Trabalho" },
          { id: "d", text: "Concordância do sócio incluído" },
        ],
        correctId: "b",
        explanation: "Pela teoria menor (corrente majoritária nos TRTs e 6ª Turma do TST), basta a frustração da execução contra a empresa para responsabilizar sócios. A teoria maior (8ª Turma do TST) exigiria prova de fraude. O Tema 26 do TST definirá qual teoria vincula. Em qualquer teoria, o IDPJ deve ser requerido pela parte — nunca de ofício (art. 855-A, CLT).",
        legalBasis: "Art. 855-A, CLT; Art. 28, §5°, CDC; Tema 26, TST",
        xp: 50,
        type: "oab",
      },
      {
        id: "q3",
        question: "Qual recurso cabe contra a decisão que NEGA seguimento ao Recurso de Revista no TST?",
        options: [
          { id: "a", text: "Recurso Ordinário" },
          { id: "b", text: "Agravo de Instrumento" },
          { id: "c", text: "Embargos de Declaração" },
          { id: "d", text: "Recurso Especial" },
        ],
        correctId: "b",
        explanation: "Art. 897, 'b', CLT: o Agravo de Instrumento serve exatamente para destrancar recurso ao qual foi negado seguimento. Se o TRT/TST nega o Recurso de Revista por falta de transcendência, a parte agrava de instrumento.",
        legalBasis: "Art. 897, 'b', CLT",
        xp: 50,
        type: "peca",
      },
    ],
  },
];

// ─── Badge definitions for semester ───────────────────────────────────────────

const SEMESTER_BADGES: Record<string, { name: string; emoji: string; desc: string }> = {
  peca_inicial:       { name: "Primeiro Peticionário",   emoji: "✍️",  desc: "Completou a Peça 1" },
  especialista_danos: { name: "Especialista em Danos",   emoji: "🛡️",  desc: "Dominou danos por acidente de trabalho" },
  defensor_dignidade: { name: "Defensor da Dignidade",   emoji: "🤝",  desc: "Dominou a peça de assédio moral" },
  mestre_contestacao: { name: "Mestre da Contestação",   emoji: "⚔️",  desc: "Elaborou contestação completa com OAB" },
  aprovado_grau1:     { name: "Aprovado no Grau 1",      emoji: "🥇",  desc: "Superou a Prova do Grau 1" },
  especialista_execucao: { name: "Especialista em Execução", emoji: "⚖️", desc: "Dominou Embargos à Execução" },
  mestre_execucao:    { name: "Mestre da Execução",      emoji: "🏛️",  desc: "Dominou IDPJ na execução trabalhista" },
  aprovado_grau2:     { name: "Aprovado no Grau 2",      emoji: "🎓",  desc: "Superou a Prova do Grau 2!" },
};

// ─── Helper functions ──────────────────────────────────────────────────────────

const TODAY = "13/03";

function getStatusLabel(aula: Aula): "hoje" | "passado" | "breve" | "futuro" {
  if (aula.date === TODAY) return "hoje";
  const [d, m] = aula.date.split("/").map(Number);
  const [td, tm] = TODAY.split("/").map(Number);
  const aulaVal = m * 100 + d;
  const todayVal = tm * 100 + td;
  if (aulaVal < todayVal) return "passado";
  if (aulaVal <= todayVal + 21) return "breve";
  return "futuro";
}

function getTypeColor(tipo: AulaType) {
  switch (tipo) {
    case "prova": return "from-yellow-500 to-orange-500";
    case "feriado": return "from-slate-400 to-slate-500";
    case "online": return "from-cyan-500 to-blue-500";
    default: return "from-primary to-purple-600";
  }
}

function getTypeIcon(tipo: AulaType, tag?: AulaTag) {
  if (tipo === "prova") return <GraduationCap className="w-4 h-4" />;
  if (tipo === "feriado") return <Star className="w-4 h-4" />;
  if (tipo === "online") return <Wifi className="w-4 h-4" />;
  if (tag === "OAB") return <Shield className="w-4 h-4" />;
  return <FileText className="w-4 h-4" />;
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function QuizModal({
  aula,
  onClose,
  onComplete,
}: {
  aula: Aula;
  onClose: () => void;
  onComplete: (xp: number, badgeId?: string) => void;
}) {
  const [step, setStep] = useState<"intro" | "quiz" | "result">("intro");
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);

  const q = aula.quiz[current];
  const total = aula.quiz.length;

  function handleSelect(id: string) {
    if (answered) return;
    setSelected(id);
    setAnswered(true);
    const correct = id === q.correctId;
    if (correct) setScore(s => s + q.xp);
    setResults(r => [...r, correct]);
  }

  function handleNext() {
    if (current + 1 < total) {
      setCurrent(c => c + 1);
      setSelected(null);
      setAnswered(false);
    } else {
      setStep("result");
    }
  }

  const totalXP = aula.quiz.reduce((s, q) => s + q.xp, 0);
  const pct = total > 0 ? Math.round((score / totalXP) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className={cn("bg-gradient-to-r p-4 text-white", getTypeColor(aula.tipo))}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {getTypeIcon(aula.tipo, aula.tag)}
              <span className="font-bold text-sm">{aula.date} — {aula.titulo}</span>
            </div>
            <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5">
          {/* INTRO */}
          {step === "intro" && (
            <div className="space-y-4">
              {aula.pecaNum && (
                <div className="flex items-center gap-2 px-3 py-2 bg-primary/10 rounded-lg">
                  <Target className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-sm font-medium text-primary">Peça {aula.pecaNum}: {aula.pecaTitulo}</span>
                </div>
              )}
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">💡 Dica da Aula</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{aula.dica}</p>
              </div>
              {aula.baseLegal.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-foreground mb-2">📖 Base Legal</p>
                  <div className="flex flex-wrap gap-1.5">
                    {aula.baseLegal.map(b => (
                      <span key={b} className="text-xs px-2 py-1 rounded-md bg-muted text-muted-foreground font-mono">{b}</span>
                    ))}
                  </div>
                </div>
              )}
              {aula.quiz.length > 0 ? (
                <div className="flex items-center justify-between pt-2">
                  <div className="text-sm text-muted-foreground">{total} questões · Até {aula.xpReward} XP</div>
                  <Button onClick={() => setStep("quiz")} className="gap-2">
                    <Zap className="w-4 h-4" /> Iniciar Quiz
                  </Button>
                </div>
              ) : (
                <Button onClick={onClose} variant="outline" className="w-full">Fechar</Button>
              )}
            </div>
          )}

          {/* QUIZ */}
          {step === "quiz" && q && (
            <div className="space-y-4">
              {/* Progress */}
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground shrink-0">{current + 1}/{total}</span>
                <Progress value={((current) / total) * 100} className="flex-1 h-1.5" />
                <span className="text-xs font-medium text-primary shrink-0">{score} XP</span>
              </div>

              {/* Question */}
              <div className="p-3 bg-muted/50 rounded-xl">
                <div className="flex items-start gap-2">
                  <Brain className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-sm font-medium text-foreground leading-relaxed">{q.question}</p>
                </div>
              </div>

              {/* Options */}
              <div className="space-y-2">
                {q.options.map(opt => {
                  const isCorrect = opt.id === q.correctId;
                  const isSelected = opt.id === selected;
                  let cls = "border border-border bg-muted/30 text-foreground hover:bg-muted";
                  if (answered && isCorrect) cls = "border-green-500 bg-green-500/10 text-green-700 dark:text-green-400";
                  else if (answered && isSelected && !isCorrect) cls = "border-red-500 bg-red-500/10 text-red-700 dark:text-red-400";

                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleSelect(opt.id)}
                      className={cn("w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all flex items-start gap-2", cls)}
                    >
                      <span className="font-bold shrink-0 mt-0.5">{opt.id.toUpperCase()})</span>
                      <span>{opt.text}</span>
                      {answered && isCorrect && <CheckCheck className="w-4 h-4 text-green-500 ml-auto shrink-0 mt-0.5" />}
                      {answered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-500 ml-auto shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>

              {/* Explanation */}
              {answered && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg"
                >
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">📌 {q.legalBasis}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{q.explanation}</p>
                </motion.div>
              )}

              {answered && (
                <Button onClick={handleNext} className="w-full gap-2">
                  {current + 1 < total ? <><ArrowRight className="w-4 h-4" /> Próxima</> : <><CheckCircle2 className="w-4 h-4" /> Ver Resultado</>}
                </Button>
              )}
            </div>
          )}

          {/* RESULT */}
          {step === "result" && (
            <div className="text-center space-y-4">
              <div className={cn(
                "w-20 h-20 rounded-full flex items-center justify-center mx-auto text-3xl",
                pct >= 70 ? "bg-green-500/20" : "bg-yellow-500/20"
              )}>
                {pct >= 70 ? "🏆" : "📚"}
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{score} XP ganhos!</p>
                <p className="text-muted-foreground text-sm">{results.filter(Boolean).length}/{total} respostas corretas ({pct}%)</p>
              </div>
              <Progress value={pct} className="h-3" />

              {aula.badgeId && pct >= 60 && (
                <div className="flex items-center gap-2 px-4 py-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
                  <span className="text-2xl">{SEMESTER_BADGES[aula.badgeId]?.emoji}</span>
                  <div className="text-left">
                    <p className="text-sm font-bold text-yellow-700 dark:text-yellow-300">Badge desbloqueado!</p>
                    <p className="text-xs text-muted-foreground">{SEMESTER_BADGES[aula.badgeId]?.name}</p>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => { setCurrent(0); setSelected(null); setAnswered(false); setScore(0); setResults([]); setStep("quiz"); }} className="flex-1 gap-1">
                  <RotateCcw className="w-4 h-4" /> Repetir
                </Button>
                <Button onClick={() => onComplete(score, pct >= 60 ? aula.badgeId : undefined)} className="flex-1 gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Concluir
                </Button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function SemesterGamePage() {
  const { state, addXP, completeChallenge, answerLegal, answerRito } = useGame();

  const [activeQuiz, setActiveQuiz] = useState<Aula | null>(null);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [earnedBadges, setEarnedBadges] = useState<Set<string>>(new Set());
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [tab, setTab] = useState<"timeline" | "badges" | "stats">("timeline");

  const totalAulas = SEMESTER.filter(a => a.tipo !== "feriado").length;
  const totalXPAvailable = SEMESTER.reduce((s, a) => s + a.xpReward, 0);
  const completedAulas = completedIds.size;
  const progressPct = Math.round((completedAulas / totalAulas) * 100);

  const semesterXP = Array.from(completedIds).reduce((sum, id) => {
    const a = SEMESTER.find(s => s.id === id);
    return sum + (a?.xpReward || 0);
  }, 0);

  function handleQuizComplete(xp: number, badgeId?: string) {
    if (activeQuiz) {
      if (!completedIds.has(activeQuiz.id)) {
        setCompletedIds(prev => new Set([...prev, activeQuiz.id]));
        addXP(xp);
        // Track legal / rito answers
        activeQuiz.quiz.forEach(q => {
          if (q.type === "legal") answerLegal(true);
          if (q.type === "rito") answerRito(true);
        });
        if (activeQuiz.badgeId) completeChallenge(activeQuiz.id, xp, activeQuiz.badgeId);
        else completeChallenge(activeQuiz.id, xp);
      }
      if (badgeId) setEarnedBadges(prev => new Set([...prev, badgeId]));
      setActiveQuiz(null);
    }
  }

  const pecas = SEMESTER.filter(a => a.pecaNum !== undefined);
  const provas = SEMESTER.filter(a => a.tipo === "prova");

  return (
    <div className="min-h-screen bg-background">
      {/* Header Banner */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-purple-700 to-indigo-900" />
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="relative px-4 py-8 md:px-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-yellow-300" />
                <span className="text-yellow-300 text-sm font-semibold uppercase tracking-wider">Semestre 2026-1</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">
                Prática de Processo<br />do Trabalho
              </h1>
              <p className="text-white/70 text-sm mt-1">Prof.ª Me. Angela Kirschner · FACCAT · Direito</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-extrabold text-white">{semesterXP}</div>
              <div className="text-white/70 text-xs">XP do semestre</div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-5">
            <div className="flex justify-between text-xs text-white/70 mb-1.5">
              <span>{completedAulas}/{totalAulas} aulas concluídas</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-yellow-400 to-green-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3 mt-4">
            {[
              { label: "Peças", value: `${pecas.filter(p => completedIds.has(p.id)).length}/${pecas.length}`, icon: FileText },
              { label: "Provas", value: `${provas.filter(p => completedIds.has(p.id)).length}/${provas.length}`, icon: GraduationCap },
              { label: "Badges", value: `${earnedBadges.size}/${Object.keys(SEMESTER_BADGES).length}`, icon: Medal },
            ].map(s => (
              <div key={s.label} className="bg-white/10 rounded-xl p-2.5 text-center">
                <s.icon className="w-4 h-4 text-white/70 mx-auto mb-1" />
                <div className="text-lg font-bold text-white">{s.value}</div>
                <div className="text-xs text-white/60">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-0 z-10 bg-background border-b border-border">
        <div className="flex">
          {(["timeline", "badges", "stats"] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "flex-1 py-3 text-sm font-medium transition-colors border-b-2",
                tab === t
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {t === "timeline" ? "📅 Cronograma" : t === "badges" ? "🏅 Badges" : "📊 Stats"}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-6 md:px-8 max-w-3xl mx-auto">

        {/* ── TIMELINE TAB ── */}
        {tab === "timeline" && (
          <div className="space-y-3">
            {SEMESTER.map((aula, idx) => {
              const status = getStatusLabel(aula);
              const done = completedIds.has(aula.id);
              const isFeriado = aula.tipo === "feriado";
              const isExpanded = expandedId === aula.id;
              const isToday = status === "hoje";

              return (
                <motion.div
                  key={aula.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                >
                  <div className={cn(
                    "rounded-xl border transition-all",
                    isToday ? "border-primary shadow-md shadow-primary/20" : "border-border",
                    done ? "opacity-80" : "",
                    isFeriado ? "opacity-60" : ""
                  )}>
                    {/* Card Header — always visible */}
                    <div
                      className={cn(
                        "flex items-center gap-3 p-3 cursor-pointer select-none",
                        !isFeriado && "hover:bg-muted/50 transition-colors rounded-xl"
                      )}
                      onClick={() => !isFeriado && setExpandedId(isExpanded ? null : aula.id)}
                    >
                      {/* Left: date badge */}
                      <div className={cn(
                        "w-12 shrink-0 text-center rounded-lg py-1.5 text-white text-xs font-bold bg-gradient-to-b",
                        getTypeColor(aula.tipo)
                      )}>
                        <div className="text-sm font-extrabold leading-tight">{aula.date.split("/")[0]}</div>
                        <div className="opacity-80">/{aula.date.split("/")[1]}</div>
                      </div>

                      {/* Middle: info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                          {aula.tag === "OAB" && (
                            <span className="text-xs px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 font-bold">OAB</span>
                          )}
                          {isToday && (
                            <span className="text-xs px-1.5 py-0.5 rounded bg-green-500/20 text-green-700 dark:text-green-400 font-bold animate-pulse">HOJE</span>
                          )}
                          {aula.tipo === "online" && (
                            <span className="text-xs px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-700 dark:text-cyan-400 font-bold">ONLINE</span>
                          )}
                          {aula.tipo === "prova" && (
                            <span className="text-xs px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-700 dark:text-orange-400 font-bold">PROVA</span>
                          )}
                        </div>
                        <p className={cn("text-sm font-semibold leading-snug truncate", isFeriado ? "text-muted-foreground" : "text-foreground")}>
                          {aula.titulo}
                        </p>
                        {aula.pecaNum && (
                          <p className="text-xs text-muted-foreground">Peça {aula.pecaNum}</p>
                        )}
                      </div>

                      {/* Right: status / action */}
                      <div className="shrink-0 flex items-center gap-2">
                        {done ? (
                          <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                          </div>
                        ) : isFeriado ? (
                          <span className="text-xl">🎉</span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-primary">+{aula.xpReward}XP</span>
                            {!isExpanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronUp className="w-4 h-4 text-muted-foreground" />}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Expanded Content */}
                    <AnimatePresence>
                      {isExpanded && !isFeriado && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-3 pb-3 pt-0 border-t border-border/50 space-y-3 mt-1">
                            <p className="text-sm text-muted-foreground leading-relaxed">{aula.subtitulo}</p>

                            {aula.pecaTitulo && (
                              <div className="flex items-center gap-2 px-2 py-1.5 bg-primary/5 rounded-lg">
                                <Target className="w-3.5 h-3.5 text-primary shrink-0" />
                                <span className="text-xs text-primary font-medium">{aula.pecaTitulo}</span>
                              </div>
                            )}

                            <p className="text-xs text-muted-foreground">💡 {aula.dica}</p>

                            {aula.baseLegal.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {aula.baseLegal.map(b => (
                                  <span key={b} className="text-xs px-1.5 py-0.5 rounded bg-muted font-mono text-muted-foreground">{b}</span>
                                ))}
                              </div>
                            )}

                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Brain className="w-3.5 h-3.5" />
                                {aula.quiz.length} questões
                                {aula.badgeId && (
                                  <span className="ml-1">· Badge: {SEMESTER_BADGES[aula.badgeId]?.emoji} {SEMESTER_BADGES[aula.badgeId]?.name}</span>
                                )}
                              </div>
                              <Button
                                size="sm"
                                onClick={() => setActiveQuiz(aula)}
                                className="gap-1.5 h-8 text-xs"
                                disabled={done}
                              >
                                {done ? (
                                  <><CheckCircle2 className="w-3.5 h-3.5" /> Concluído</>
                                ) : (
                                  <><PlayCircle className="w-3.5 h-3.5" /> {aula.quiz.length > 0 ? "Estudar + Quiz" : "Ver conteúdo"}</>
                                )}
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* ── BADGES TAB ── */}
        {tab === "badges" && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Desbloqueie badges completando cada aula com 60%+ de acertos no quiz.</p>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(SEMESTER_BADGES).map(([id, b]) => {
                const earned = earnedBadges.has(id);
                const aula = SEMESTER.find(a => a.badgeId === id);
                return (
                  <motion.div
                    key={id}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={cn(
                      "rounded-xl border p-4 text-center transition-all",
                      earned
                        ? "border-yellow-500/50 bg-yellow-500/5 shadow-sm"
                        : "border-border bg-muted/20 opacity-60"
                    )}
                  >
                    <div className={cn("text-4xl mb-2", !earned && "grayscale opacity-40")}>{b.emoji}</div>
                    <p className={cn("text-sm font-bold", earned ? "text-foreground" : "text-muted-foreground")}>{b.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{b.desc}</p>
                    {aula && (
                      <p className="text-xs text-muted-foreground mt-1.5">📅 {aula.date}</p>
                    )}
                    {earned && (
                      <div className="mt-2 flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                        <span className="text-xs text-green-600 font-medium">Desbloqueado</span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── STATS TAB ── */}
        {tab === "stats" && (
          <div className="space-y-4">
            {/* Overall */}
            <Card>
              <CardContent className="p-4 space-y-3">
                <p className="font-semibold text-sm text-foreground">Desempenho no Semestre</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "XP do Semestre", value: semesterXP, suffix: "XP", icon: Zap, color: "text-yellow-500" },
                    { label: "Aulas Concluídas", value: `${completedAulas}/${totalAulas}`, suffix: "", icon: CheckCircle2, color: "text-green-500" },
                    { label: "XP Disponível", value: totalXPAvailable, suffix: "XP", icon: Target, color: "text-blue-500" },
                    { label: "Badges", value: `${earnedBadges.size}/${Object.keys(SEMESTER_BADGES).length}`, suffix: "", icon: Award, color: "text-purple-500" },
                  ].map(s => (
                    <div key={s.label} className="flex items-center gap-3 p-3 bg-muted/40 rounded-xl">
                      <s.icon className={cn("w-5 h-5 shrink-0", s.color)} />
                      <div>
                        <p className="text-xs text-muted-foreground">{s.label}</p>
                        <p className="font-bold text-foreground">{s.value}{s.suffix}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Peças Progress */}
            <Card>
              <CardContent className="p-4">
                <p className="font-semibold text-sm text-foreground mb-3">Peças Processuais</p>
                <div className="space-y-2">
                  {pecas.map(p => {
                    const done = completedIds.has(p.id);
                    return (
                      <div key={p.id} className="flex items-center gap-2">
                        <div className={cn("w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
                          done ? "bg-green-500 text-white" : "bg-muted text-muted-foreground"
                        )}>
                          {p.pecaNum}
                        </div>
                        <span className={cn("text-xs flex-1 truncate", done ? "text-foreground" : "text-muted-foreground")}>
                          {p.pecaTitulo}
                        </span>
                        {p.tag === "OAB" && <span className="text-xs px-1 py-0.5 rounded bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 font-bold">OAB</span>}
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Level Progress */}
            <Card>
              <CardContent className="p-4">
                <p className="font-semibold text-sm text-foreground mb-3">Progresso Global (XP total: {state.xp})</p>
                <div className="space-y-1.5">
                  {[
                    { name: "Estagiário", emoji: "🎓", min: 0, max: 100 },
                    { name: "Paralegal", emoji: "📋", min: 100, max: 300 },
                    { name: "Adv. Júnior", emoji: "⚖️", min: 300, max: 600 },
                    { name: "Adv. Pleno", emoji: "🏛️", min: 600, max: 1000 },
                    { name: "Adv. Sênior", emoji: "👔", min: 1000, max: 1500 },
                    { name: "Coordenador", emoji: "🎯", min: 1500, max: 2200 },
                    { name: "Sócio", emoji: "💼", min: 2200, max: 9999 },
                  ].map(l => {
                    const active = state.xp >= l.min;
                    const current = state.xp >= l.min && state.xp < l.max;
                    const pct = current
                      ? Math.min(100, Math.round(((state.xp - l.min) / (l.max - l.min)) * 100))
                      : state.xp >= l.max ? 100 : 0;
                    return (
                      <div key={l.name} className={cn("flex items-center gap-2 p-2 rounded-lg", current ? "bg-primary/10" : "")}>
                        <span className={cn("text-lg", !active && "grayscale opacity-30")}>{l.emoji}</span>
                        <div className="flex-1">
                          <div className="flex justify-between text-xs mb-0.5">
                            <span className={cn("font-medium", active ? "text-foreground" : "text-muted-foreground")}>{l.name}</span>
                            <span className="text-muted-foreground">{l.min} XP</span>
                          </div>
                          <div className="h-1 bg-muted rounded-full overflow-hidden">
                            <div className={cn("h-full rounded-full transition-all", current ? "bg-primary" : active ? "bg-green-500" : "bg-muted-foreground/20")}
                              style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                        {active && !current && <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" />}
                        {current && <Flame className="w-3.5 h-3.5 text-primary shrink-0 animate-pulse" />}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Quiz Modal */}
      <AnimatePresence>
        {activeQuiz && (
          <QuizModal
            aula={activeQuiz}
            onClose={() => setActiveQuiz(null)}
            onComplete={handleQuizComplete}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
