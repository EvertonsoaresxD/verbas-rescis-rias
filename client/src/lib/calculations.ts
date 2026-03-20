import { differenceInDays, differenceInMonths, differenceInYears, parseISO, format } from "date-fns";

export type TerminationType =
  | "sem_justa_causa"
  | "com_justa_causa"
  | "pedido_demissao"
  | "rescisao_indireta"
  | "acordo"
  | "prazo_determinado";

export interface CalculationInput {
  admissionDate: string;
  terminationDate: string;
  salary: number;
  terminationType: TerminationType;
  lastVacationDate?: string;
  fgtsBalance?: number;
  overtime?: number; // monthly average hours
  nightShift?: number; // percentage
  otherBenefits?: number;
}

export interface VerbaItem {
  name: string;
  legalBasis: string;
  legalArticle: string;
  calculation: string;
  value: number;
  isControversy?: boolean; // Art 467
}

export interface CalculationResult {
  verbas: VerbaItem[];
  total: number;
  procedureType: "sumarissimo" | "ordinario";
  minimumWageMultiple: number;
  currentMinWage: number;
  fgtsRelease: boolean;
  unemploymentInsurance: boolean;
  unemploymentInsuranceParcels?: number;
  alerts: string[];
  workMonths: number;
  workDays: number;
}

// Current minimum wage Brazil 2026
const MINIMUM_WAGE = 1518;

export function calcularVerbas(input: CalculationInput): CalculationResult {
  const admission = parseISO(input.admissionDate);
  const termination = parseISO(input.terminationDate);

  const totalMonths = differenceInMonths(termination, admission);
  const totalDays = differenceInDays(termination, admission);
  const totalYears = differenceInYears(termination, admission);
  const remainingMonthsAfterYears = totalMonths - totalYears * 12;

  // Days worked in last month
  const dayOfTermination = termination.getDate();
  const daysInLastMonth = new Date(termination.getFullYear(), termination.getMonth() + 1, 0).getDate();

  const verbas: VerbaItem[] = [];
  const alerts: string[] = [];

  const dailySalary = input.salary / 30;
  const hourlyRate = input.salary / 220;

  // === SALDO DE SALÁRIO ===
  const saldoSalario = dailySalary * dayOfTermination;
  verbas.push({
    name: "Saldo de Salário",
    legalBasis: "Art. 462, CLT",
    legalArticle: "Art. 462",
    calculation: `${dayOfTermination} dias × R$ ${dailySalary.toFixed(2)} (diária)`,
    value: saldoSalario,
    isControversy: true,
  });

  // === AVISO PRÉVIO ===
  const noticeDays = 30 + Math.min(totalYears * 3, 60); // max 90 days by law
  const avisoPrevioValue = (input.salary / 30) * noticeDays;

  if (
    input.terminationType === "sem_justa_causa" ||
    input.terminationType === "rescisao_indireta" ||
    input.terminationType === "acordo"
  ) {
    const isAcordo = input.terminationType === "acordo";
    verbas.push({
      name: isAcordo ? "Aviso Prévio (50%)" : "Aviso Prévio Indenizado",
      legalBasis: "Art. 487, CLT / Lei 12.506/2011",
      legalArticle: "Art. 487",
      calculation: `${noticeDays} dias × R$ ${dailySalary.toFixed(2)} ${isAcordo ? "× 50%" : ""}`,
      value: isAcordo ? avisoPrevioValue * 0.5 : avisoPrevioValue,
      isControversy: true,
    });
  } else if (input.terminationType === "pedido_demissao") {
    // Employee owes notice period - don't include or show as negative
    alerts.push("⚠️ Pedido de demissão: o empregado deve cumprir aviso prévio de " + noticeDays + " dias ou ter o valor descontado.");
  } else if (input.terminationType === "prazo_determinado") {
    // Indenização de 50% do restante
    verbas.push({
      name: "Indenização Contrato Prazo Determinado",
      legalBasis: "Art. 479, CLT",
      legalArticle: "Art. 479",
      calculation: "50% da remuneração dos dias restantes",
      value: input.salary * 0.5,
    });
  }

  // === FÉRIAS ===
  const lastVacation = input.lastVacationDate ? parseISO(input.lastVacationDate) : admission;
  const monthsSinceVacation = differenceInMonths(termination, lastVacation);
  const feriasVencidasPeriods = Math.floor(monthsSinceVacation / 12);
  const feriasProporcionaisMonths = monthsSinceVacation % 12;

  // Férias vencidas
  if (feriasVencidasPeriods > 0) {
    const feriasVencidas = input.salary * feriasVencidasPeriods;
    const tercoConstitucional = feriasVencidas / 3;
    verbas.push({
      name: `Férias Vencidas (${feriasVencidasPeriods} período${feriasVencidasPeriods > 1 ? "s" : ""})`,
      legalBasis: "Art. 146, CLT",
      legalArticle: "Art. 146",
      calculation: `R$ ${input.salary.toFixed(2)} × ${feriasVencidasPeriods} período${feriasVencidasPeriods > 1 ? "s" : ""}`,
      value: feriasVencidas,
      isControversy: true,
    });
    verbas.push({
      name: "1/3 Constitucional s/ Férias Vencidas",
      legalBasis: "Art. 7°, XVII, CF/88",
      legalArticle: "Art. 7°, XVII CF",
      calculation: `R$ ${feriasVencidas.toFixed(2)} ÷ 3`,
      value: tercoConstitucional,
      isControversy: true,
    });
    alerts.push("📌 Férias vencidas + 1/3 são parcelas incontroversas (Art. 467 CLT) — devem ser pagas imediatamente.");
  }

  // Férias proporcionais (all termination types except dismissal with just cause)
  if (
    input.terminationType !== "com_justa_causa" &&
    feriasProporcionaisMonths > 0
  ) {
    const feriasProporcionais = (input.salary / 12) * feriasProporcionaisMonths;
    const tercoProportional = feriasProporcionais / 3;
    verbas.push({
      name: `Férias Proporcionais (${feriasProporcionaisMonths}/12 avos)`,
      legalBasis: "Art. 147, CLT",
      legalArticle: "Art. 147",
      calculation: `(R$ ${input.salary.toFixed(2)} / 12) × ${feriasProporcionaisMonths} meses`,
      value: feriasProporcionais,
    });
    verbas.push({
      name: "1/3 Constitucional s/ Férias Proporcionais",
      legalBasis: "Art. 7°, XVII, CF/88",
      legalArticle: "Art. 7°, XVII CF",
      calculation: `R$ ${feriasProporcionais.toFixed(2)} ÷ 3`,
      value: tercoProportional,
    });
  }

  // === 13º SALÁRIO ===
  const month13Months = termination.getMonth() + 1; // months of current year
  if (input.terminationType !== "com_justa_causa") {
    const decimo13 = (input.salary / 12) * month13Months;
    verbas.push({
      name: `13º Salário Proporcional (${month13Months}/12 avos)`,
      legalBasis: "Art. 3°, Lei 4.090/1962",
      legalArticle: "Lei 4.090/62",
      calculation: `(R$ ${input.salary.toFixed(2)} / 12) × ${month13Months} meses`,
      value: decimo13,
      isControversy: true,
    });
  }

  // === OVERTIME ===
  if (input.overtime && input.overtime > 0) {
    const overtimeMonthly = input.overtime * hourlyRate * 1.5 * (totalMonths % 12 || 1);
    verbas.push({
      name: "Horas Extras (estimativa)",
      legalBasis: "Art. 59, CLT",
      legalArticle: "Art. 59",
      calculation: `${input.overtime}h/mês × R$ ${(hourlyRate * 1.5).toFixed(2)}/h`,
      value: overtimeMonthly,
    });
  }

  // === NIGHT SHIFT ===
  if (input.nightShift && input.nightShift > 0) {
    const nightValue = input.salary * (input.nightShift / 100) * 0.2;
    verbas.push({
      name: "Adicional Noturno",
      legalBasis: "Art. 73, CLT",
      legalArticle: "Art. 73",
      calculation: `20% sobre R$ ${(input.salary * input.nightShift / 100).toFixed(2)}`,
      value: nightValue,
    });
  }

  // === OTHER BENEFITS ===
  if (input.otherBenefits && input.otherBenefits > 0) {
    verbas.push({
      name: "Outros Adicionais Habituais",
      legalBasis: "Art. 457, CLT",
      legalArticle: "Art. 457",
      calculation: "Valor informado",
      value: input.otherBenefits,
    });
  }

  // === FGTS MULTA ===
  const fgtsBalance = input.fgtsBalance || input.salary * 0.08 * totalMonths;
  if (
    input.terminationType === "sem_justa_causa" ||
    input.terminationType === "rescisao_indireta"
  ) {
    const fgtsMulhta = fgtsBalance * 0.4;
    verbas.push({
      name: "Multa de 40% sobre FGTS",
      legalBasis: "Art. 18, §1°, Lei 8.036/90",
      legalArticle: "Art. 18 Lei 8.036",
      calculation: `R$ ${fgtsBalance.toFixed(2)} × 40%`,
      value: fgtsMulhta,
    });
  } else if (input.terminationType === "acordo") {
    const fgtsMulhta = fgtsBalance * 0.2;
    verbas.push({
      name: "Multa de 20% sobre FGTS (Acordo Rescisório)",
      legalBasis: "Art. 484-A, CLT (Lei 13.467/2017)",
      legalArticle: "Art. 484-A CLT",
      calculation: `R$ ${fgtsBalance.toFixed(2)} × 20%`,
      value: fgtsMulhta,
    });
  }

  const total = verbas.reduce((sum, v) => sum + v.value, 0);

  // === RITO PROCESSUAL ===
  const minimumWageMultiple = total / MINIMUM_WAGE;
  const procedureType: "sumarissimo" | "ordinario" = minimumWageMultiple <= 40 ? "sumarissimo" : "ordinario";

  // === FGTS RELEASE ===
  const fgtsRelease =
    input.terminationType === "sem_justa_causa" ||
    input.terminationType === "rescisao_indireta" ||
    input.terminationType === "prazo_determinado";

  // === UNEMPLOYMENT INSURANCE ===
  const unemploymentInsurance =
    input.terminationType === "sem_justa_causa" ||
    input.terminationType === "rescisao_indireta";

  let unemploymentInsuranceParcels: number | undefined;
  if (unemploymentInsurance) {
    if (totalMonths >= 24) unemploymentInsuranceParcels = 5;
    else if (totalMonths >= 12) unemploymentInsuranceParcels = 4;
    else unemploymentInsuranceParcels = 3;
  }

  // Art 467 alert
  const controversyItems = verbas.filter(v => v.isControversy);
  if (controversyItems.length > 0) {
    const controversyTotal = controversyItems.reduce((s, v) => s + v.value, 0);
    alerts.push(
      `⚖️ Art. 467 CLT: Parcelas incontroversas (R$ ${controversyTotal.toFixed(2)}) devem ser pagas até a data da audiência, sob pena de acréscimo de 50%.`
    );
  }

  if (totalYears >= 1) {
    alerts.push(`📋 Empregado com ${totalYears} ano${totalYears > 1 ? "s" : ""} e ${remainingMonthsAfterYears} mês${remainingMonthsAfterYears !== 1 ? "es" : ""} de contrato. Aviso prévio proporcional: ${noticeDays} dias (Lei 12.506/2011).`);
  }

  return {
    verbas,
    total,
    procedureType,
    minimumWageMultiple,
    currentMinWage: MINIMUM_WAGE,
    fgtsRelease,
    unemploymentInsurance,
    unemploymentInsuranceParcels,
    alerts,
    workMonths: totalMonths,
    workDays: totalDays,
  };
}

export const TERMINATION_LABELS: Record<TerminationType, string> = {
  sem_justa_causa: "Dispensa sem Justa Causa",
  com_justa_causa: "Dispensa com Justa Causa",
  pedido_demissao: "Pedido de Demissão",
  rescisao_indireta: "Rescisão Indireta",
  acordo: "Acordo (Lei 13.467/2017)",
  prazo_determinado: "Término de Contrato por Prazo Determinado",
};

export interface Challenge {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: "basico" | "complexo" | "polemico" | "rapido";
  difficulty: 1 | 2 | 3;
  timeMinutes: number;
  xpReward: number;
  badgeReward?: string;
  input: CalculationInput;
  questions: ChallengeQuestion[];
}

export interface ChallengeQuestion {
  id: string;
  text: string;
  type: "calculation" | "rito" | "art467" | "legal";
  correctAnswer: string | number;
  tolerance?: number; // for numeric answers
  explanation: string;
  points: number;
}

export const CHALLENGES: Challenge[] = [
  {
    id: "caso-001",
    title: "A Demissão de Maria",
    subtitle: "Caso #001",
    description: "Maria, recepcionista de um consultório médico, trabalhou por 2 anos e 4 meses. Foi demitida sem justa causa em 15/03/2026. Salário de R$ 1.800,00. Nunca gozou férias completas — última saída de férias foi em 15/03/2025.",
    category: "basico",
    difficulty: 1,
    timeMinutes: 10,
    xpReward: 50,
    badgeReward: "Primeiro Caso",
    input: {
      admissionDate: "2023-11-15",
      terminationDate: "2026-03-15",
      salary: 1800,
      terminationType: "sem_justa_causa",
      lastVacationDate: "2025-03-15",
      fgtsBalance: 4320,
    },
    questions: [
      {
        id: "q1",
        text: "Qual é o valor total das verbas rescisórias de Maria?",
        type: "calculation",
        correctAnswer: 0, // calculated dynamically
        tolerance: 50,
        explanation: "O cálculo inclui: saldo de salário, aviso prévio indenizado de 33 dias (30 + 3 anos), férias proporcionais + 1/3, 13º proporcional e multa de 40% sobre o FGTS.",
        points: 20,
      },
      {
        id: "q2",
        text: "Qual rito processual se aplica ao caso de Maria?",
        type: "rito",
        correctAnswer: "sumarissimo",
        explanation: "O rito sumaríssimo aplica-se quando o valor da causa não ultrapassa 40 salários mínimos (art. 852-A, CLT). Com salário de R$1.800, o total fica abaixo desse limite.",
        points: 15,
      },
      {
        id: "q3",
        text: "Quais verbas são consideradas incontroversas pelo Art. 467 da CLT?",
        type: "art467",
        correctAnswer: "saldo_ferias_decimo",
        explanation: "São incontroversas: saldo de salário, férias vencidas + 1/3 e 13º salário proporcional. O aviso prévio pode ser controverso quando há discussão sobre sua proporcionalidade.",
        points: 15,
      },
    ],
  },
  {
    id: "caso-002",
    title: "O Pedido de Demissão de Pedro",
    subtitle: "Caso #002",
    description: "Pedro, analista de sistemas, pediu demissão após 5 anos na empresa. Salário de R$ 4.500,00. Demissão em 20/01/2026. Não havia horas extras. Saldo de FGTS: R$ 21.600,00.",
    category: "basico",
    difficulty: 1,
    timeMinutes: 10,
    xpReward: 40,
    input: {
      admissionDate: "2021-01-20",
      terminationDate: "2026-01-20",
      salary: 4500,
      terminationType: "pedido_demissao",
      fgtsBalance: 21600,
    },
    questions: [
      {
        id: "q1",
        text: "No pedido de demissão, o empregado tem direito à multa de 40% sobre o FGTS?",
        type: "legal",
        correctAnswer: "nao",
        explanation: "Não. A multa de 40% sobre o FGTS é devida apenas na dispensa sem justa causa e na rescisão indireta. No pedido de demissão, o empregado pode inclusive ter o aviso prévio descontado.",
        points: 20,
      },
      {
        id: "q2",
        text: "Qual rito processual se aplica (valor da causa > 40 SM)?",
        type: "rito",
        correctAnswer: "ordinario",
        explanation: "Com salário de R$4.500 e 5 anos de contrato, o total das verbas ultrapassa 40 salários mínimos (R$60.720), portanto aplica-se o rito ordinário.",
        points: 15,
      },
    ],
  },
  {
    id: "caso-003",
    title: "O Segurança Noturno João",
    subtitle: "Caso #003",
    description: "João trabalhou 3 anos como segurança noturno (22h-06h). Salário base: R$ 2.200,00. Demitido sem justa causa. Adicional noturno de 20% sobre 100% do salário. Saldo FGTS: R$ 7.920,00.",
    category: "complexo",
    difficulty: 2,
    timeMinutes: 15,
    xpReward: 70,
    input: {
      admissionDate: "2023-03-13",
      terminationDate: "2026-03-13",
      salary: 2200,
      terminationType: "sem_justa_causa",
      nightShift: 100,
      fgtsBalance: 7920,
    },
    questions: [
      {
        id: "q1",
        text: "Qual o percentual do adicional noturno previsto no Art. 73 CLT?",
        type: "legal",
        correctAnswer: "20",
        explanation: "O adicional noturno é de 20% sobre a hora diurna, conforme Art. 73 da CLT. O período noturno é das 22h às 05h.",
        points: 15,
      },
      {
        id: "q2",
        text: "O adicional noturno habitual integra a base de cálculo das verbas rescisórias?",
        type: "legal",
        correctAnswer: "sim",
        explanation: "Sim. O adicional noturno habitual integra o salário e, por consequência, a base de cálculo de todas as verbas rescisórias (Súmula 60, TST).",
        points: 20,
      },
    ],
  },
  {
    id: "caso-004",
    title: "A Rescisão Indireta de Ana",
    subtitle: "Caso #004",
    description: "Ana, professora, foi vítima de assédio moral por 6 meses. Após documentar os fatos, ajuizou rescisão indireta (falta grave do empregador). Salário: R$ 3.100,00. Contrato de 4 anos. Saldo FGTS: R$ 11.880,00.",
    category: "polemico",
    difficulty: 3,
    timeMinutes: 20,
    xpReward: 100,
    input: {
      admissionDate: "2022-03-13",
      terminationDate: "2026-03-13",
      salary: 3100,
      terminationType: "rescisao_indireta",
      fgtsBalance: 11880,
    },
    questions: [
      {
        id: "q1",
        text: "Na rescisão indireta, o empregado tem os mesmos direitos da dispensa sem justa causa?",
        type: "legal",
        correctAnswer: "sim",
        explanation: "Sim. A rescisão indireta (art. 483 CLT) é como uma 'demissão às avessas' — o empregado rompe o contrato por falta grave do empregador, tendo direito a todas as verbas da dispensa sem justa causa, incluindo multa de 40% e seguro-desemprego.",
        points: 25,
      },
      {
        id: "q2",
        text: "Qual artigo da CLT fundamenta a rescisão indireta?",
        type: "legal",
        correctAnswer: "483",
        explanation: "O Art. 483 da CLT lista as hipóteses de falta grave do empregador que autorizam o empregado a considerar rescindido o contrato e pleitear a indenização devida.",
        points: 15,
      },
    ],
  },
  {
    id: "caso-005",
    title: "O Acordo Rescisório",
    subtitle: "Caso #005",
    description: "Carlos e sua empresa chegaram a um acordo rescisório nos termos da Lei 13.467/2017 (Reforma Trabalhista). Salário: R$ 2.800,00. Contrato de 3 anos. Saldo FGTS: R$ 8.064,00.",
    category: "polemico",
    difficulty: 2,
    timeMinutes: 15,
    xpReward: 80,
    input: {
      admissionDate: "2023-03-13",
      terminationDate: "2026-03-13",
      salary: 2800,
      terminationType: "acordo",
      fgtsBalance: 8064,
    },
    questions: [
      {
        id: "q1",
        text: "No acordo rescisório (Art. 484-A CLT), qual o percentual da multa FGTS?",
        type: "legal",
        correctAnswer: "20",
        explanation: "Na rescisão por acordo, a multa do FGTS é de 20% (metade dos 40% da dispensa sem justa causa). O aviso prévio também é pago na metade. O seguro-desemprego NÃO é devido.",
        points: 20,
      },
      {
        id: "q2",
        text: "O empregado tem direito ao seguro-desemprego no acordo rescisório?",
        type: "legal",
        correctAnswer: "nao",
        explanation: "Não. O seguro-desemprego é uma das concessões do empregado no acordo: ele abre mão do seguro-desemprego em troca de poder sacar 80% do FGTS e receber a indenização de 20%.",
        points: 15,
      },
    ],
  },
  {
    id: "caso-006",
    title: "Justa Causa Contestada",
    subtitle: "Caso #006",
    description: "Roberto foi dispensado por justa causa sob acusação de desídia. Ele nega os fatos e quer saber suas perdas comparadas à dispensa sem justa causa. Salário: R$ 1.950,00. Contrato de 1 ano e 8 meses.",
    category: "polemico",
    difficulty: 3,
    timeMinutes: 20,
    xpReward: 90,
    input: {
      admissionDate: "2024-07-13",
      terminationDate: "2026-03-13",
      salary: 1950,
      terminationType: "com_justa_causa",
      fgtsBalance: 0,
    },
    questions: [
      {
        id: "q1",
        text: "Na dispensa por justa causa, o empregado tem direito a férias proporcionais?",
        type: "legal",
        correctAnswer: "nao",
        explanation: "Não. Na justa causa, o empregado perde: aviso prévio, 13º salário proporcional, férias proporcionais e a multa de 40% do FGTS. Mantém apenas: saldo de salário, férias vencidas + 1/3 e levantamento do FGTS sem multa.",
        points: 25,
      },
      {
        id: "q2",
        text: "Qual artigo da CLT lista as hipóteses de justa causa do empregado?",
        type: "legal",
        correctAnswer: "482",
        explanation: "O Art. 482 da CLT lista as causas que constituem justa causa para rescisão do contrato: improbidade, incontinência, negociação habitual, condenação criminal, desídia, embriaguez, violação de segredo, ato de indisciplina, abandono, entre outros.",
        points: 15,
      },
    ],
  },
  {
    id: "caso-007",
    title: "Contrato por Prazo Determinado",
    subtitle: "Caso #007",
    description: "Lúcia foi contratada como estagiária técnica por contrato de 1 ano (01/03/2025 a 01/03/2026). A empresa rescindiu o contrato em 01/12/2025 sem motivo justificado. Salário: R$ 1.518,00.",
    category: "complexo",
    difficulty: 2,
    timeMinutes: 15,
    xpReward: 70,
    input: {
      admissionDate: "2025-03-01",
      terminationDate: "2025-12-01",
      salary: 1518,
      terminationType: "prazo_determinado",
    },
    questions: [
      {
        id: "q1",
        text: "Qual artigo prevê a indenização por rescisão antecipada de contrato por prazo determinado?",
        type: "legal",
        correctAnswer: "479",
        explanation: "O Art. 479 CLT prevê que, na rescisão antecipada por iniciativa do empregador, é devida indenização correspondente à metade da remuneração pelos dias restantes do contrato.",
        points: 20,
      },
    ],
  },
  {
    id: "caso-008",
    title: "Horas Extras Sistemáticas",
    subtitle: "Caso #008",
    description: "Fernando, engenheiro, fazia em média 30 horas extras/mês. Salário de R$ 6.000,00. Contrato de 2 anos. Demitido sem justa causa. As horas extras nunca foram registradas.",
    category: "complexo",
    difficulty: 3,
    timeMinutes: 25,
    xpReward: 100,
    input: {
      admissionDate: "2024-03-13",
      terminationDate: "2026-03-13",
      salary: 6000,
      terminationType: "sem_justa_causa",
      overtime: 30,
      fgtsBalance: 11520,
    },
    questions: [
      {
        id: "q1",
        text: "Horas extras habituais integram o cálculo de quais verbas?",
        type: "legal",
        correctAnswer: "todas",
        explanation: "As horas extras habituais integram o salário e, por reflexo, o cálculo de todas as verbas: aviso prévio, férias + 1/3, 13º salário e FGTS. Essa integração está consagrada na Súmula 264 do TST.",
        points: 25,
      },
      {
        id: "q2",
        text: "Qual o adicional mínimo para horas extras previsto na Constituição?",
        type: "legal",
        correctAnswer: "50",
        explanation: "O Art. 7°, XVI da CF/88 estabelece o adicional mínimo de 50% sobre a hora normal. Acordos coletivos podem prever percentuais maiores.",
        points: 15,
      },
    ],
  },
  {
    id: "caso-009",
    title: "Petição Inicial - Rito Correto",
    subtitle: "Caso #009",
    description: "Você recebeu três clientes com os seguintes valores de causa: R$ 45.000,00 (Caso A), R$ 72.000,00 (Caso B) e R$ 28.000,00 (Caso C). Identifique o rito correto para cada um.",
    category: "rapido",
    difficulty: 1,
    timeMinutes: 5,
    xpReward: 60,
    input: {
      admissionDate: "2024-01-01",
      terminationDate: "2026-01-01",
      salary: 3800,
      terminationType: "sem_justa_causa",
    },
    questions: [
      {
        id: "q1",
        text: "Qual o limite do rito sumaríssimo em salários mínimos (SM)?",
        type: "legal",
        correctAnswer: "40",
        explanation: "O rito sumaríssimo aplica-se a causas que não excedam 40 salários mínimos (art. 852-A CLT). Com SM de R$1.518, o limite é R$60.720. Casos acima disso tramitam pelo rito ordinário.",
        points: 20,
      },
    ],
  },
  {
    id: "caso-010",
    title: "Rescisão de Doméstica",
    subtitle: "Caso #010",
    description: "Vera, empregada doméstica registrada há 4 anos, foi dispensada sem justa causa. Salário: R$ 1.518,00. Saldo FGTS: R$ 2.909,00. Aplica-se a LC 150/2015 (Lei das Domésticas).",
    category: "basico",
    difficulty: 2,
    timeMinutes: 12,
    xpReward: 60,
    input: {
      admissionDate: "2022-03-13",
      terminationDate: "2026-03-13",
      salary: 1518,
      terminationType: "sem_justa_causa",
      fgtsBalance: 2909,
    },
    questions: [
      {
        id: "q1",
        text: "O empregado doméstico faz jus à multa de 40% do FGTS na dispensa sem justa causa?",
        type: "legal",
        correctAnswer: "sim",
        explanation: "Sim. A LC 150/2015 equiparou os direitos dos domésticos aos demais empregados, incluindo o FGTS com multa de 40% na dispensa sem justa causa.",
        points: 20,
      },
    ],
  },
];

export const LEVELS = [
  { level: 1, name: "Estagiário", emoji: "🎓", minXp: 0, maxXp: 100, color: "#94A3B8" },
  { level: 2, name: "Paralegal", emoji: "📋", minXp: 100, maxXp: 300, color: "#22D3EE" },
  { level: 3, name: "Advogado Júnior", emoji: "⚖️", minXp: 300, maxXp: 600, color: "#10B981" },
  { level: 4, name: "Advogado Pleno", emoji: "🏛️", minXp: 600, maxXp: 1000, color: "#3B82F6" },
  { level: 5, name: "Advogado Sênior", emoji: "👔", minXp: 1000, maxXp: 1500, color: "#8B5CF6" },
  { level: 6, name: "Coordenador Trabalhista", emoji: "🎯", minXp: 1500, maxXp: 2200, color: "#F59E0B" },
  { level: 7, name: "Sócio do Escritório", emoji: "💼", minXp: 2200, maxXp: 9999, color: "#EAB308" },
];

export function getLevelInfo(xp: number) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXp) return LEVELS[i];
  }
  return LEVELS[0];
}

export function getNextLevel(xp: number) {
  const current = getLevelInfo(xp);
  return LEVELS.find(l => l.level === current.level + 1) || null;
}

export const BADGES = [
  { id: "primeiro_caso", name: "Primeiro Caso", emoji: "🏆", description: "Completou seu primeiro desafio", category: "carreira" },
  { id: "conhecedor_clt", name: "Conhecedor da CLT", emoji: "📚", description: "Acertou 10 fundamentos legais", category: "conhecimento" },
  { id: "calculista_expert", name: "Calculista Expert", emoji: "🧮", description: "50 cálculos corretos", category: "conhecimento" },
  { id: "mestre_ritos", name: "Mestre dos Ritos", emoji: "⚖️", description: "Classificou corretamente 20 processos", category: "conhecimento" },
  { id: "precisao_cirurgica", name: "Precisão Cirúrgica", emoji: "🎯", description: "10 cálculos sem erro", category: "conhecimento" },
  { id: "guardiao_467", name: "Guardião do Art. 467", emoji: "📖", description: "Identificou 15 parcelas incontroversas", category: "conhecimento" },
  { id: "raio", name: "Raio", emoji: "⚡", description: "Cálculo em menos de 3 minutos", category: "velocidade" },
  { id: "maratonista", name: "Maratonista", emoji: "🏃", description: "10 cálculos no mesmo dia", category: "velocidade" },
  { id: "streak_7", name: "Streak 7", emoji: "🔥", description: "7 dias consecutivos usando o sistema", category: "velocidade" },
  { id: "advogado_trabalhista", name: "Advogado Trabalhista", emoji: "👨‍⚖️", description: "Atingiu nível 3", category: "carreira" },
  { id: "socio", name: "Sócio", emoji: "🏆", description: "Atingiu o nível máximo", category: "carreira" },
  { id: "perfeccionista", name: "Perfeccionista", emoji: "💯", description: "95% de acertos em 30 cálculos", category: "carreira" },
];
