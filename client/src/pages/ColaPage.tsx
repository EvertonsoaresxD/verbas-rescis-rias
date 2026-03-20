import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen, Search, ChevronDown, ChevronUp, Zap, Scale, Clock, FileText,
  AlertCircle, CheckCircle2, Calculator, Gavel, Shield, Info, Copy, Check,
  BookMarked, Layers, ArrowRight, Star
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ─── Types ─────────────────────────────────────────────────────────────────

type Tag = "Cálculo" | "Rito" | "Peça" | "Prazo" | "OAB" | "Prova" | "CLT" | "Processo";

interface ColaCard {
  id: string;
  aula: string;
  date: string;
  titulo: string;
  tag: Tag;
  color: string;
  icon: React.ReactNode;
  conteudo: {
    resumo: string;
    formulas?: { nome: string; formula: string; exemplo?: string }[];
    artigos: { art: string; descricao: string }[];
    dicas: string[];
    atencao?: string[];
  };
}

// ─── Data ──────────────────────────────────────────────────────────────────

const TAG_COLORS: Record<Tag, string> = {
  "Cálculo":  "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  "Rito":     "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300",
  "Peça":     "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
  "Prazo":    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  "OAB":      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  "Prova":    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  "CLT":      "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300",
  "Processo": "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
};

const COLA: ColaCard[] = [
  {
    id: "c01",
    aula: "Aula 01",
    date: "13/03",
    titulo: "Verbas Rescisórias — Cálculo",
    tag: "Cálculo",
    color: "border-l-blue-500",
    icon: <Calculator className="w-4 h-4 text-blue-500" />,
    conteudo: {
      resumo: "As verbas rescisórias variam conforme a modalidade de rescisão. Há 6 tipos: sem justa causa, com justa causa, pedido de demissão, rescisão indireta, acordo rescisório (art. 484-A) e prazo determinado.",
      formulas: [
        {
          nome: "Saldo de Salário",
          formula: "Salário ÷ 30 × dias trabalhados no mês",
          exemplo: "R$ 3.000 ÷ 30 × 15 dias = R$ 1.500,00",
        },
        {
          nome: "Férias Proporcionais",
          formula: "(Salário + 1/3) ÷ 12 × meses do período aquisitivo",
          exemplo: "R$ 3.000 × 4/3 ÷ 12 × 8 meses = R$ 2.666,67",
        },
        {
          nome: "13º Proporcional",
          formula: "Salário ÷ 12 × meses trabalhados no ano",
          exemplo: "R$ 3.000 ÷ 12 × 5 meses = R$ 1.250,00",
        },
        {
          nome: "Aviso Prévio Proporcional",
          formula: "30 dias + (3 dias × anos completos) — máx. 90 dias",
          exemplo: "5 anos: 30 + 15 = 45 dias de aviso",
        },
        {
          nome: "Multa FGTS (Sem JC)",
          formula: "Saldo FGTS × 40%",
          exemplo: "R$ 8.000 × 40% = R$ 3.200,00",
        },
        {
          nome: "Multa FGTS (Acordo 484-A)",
          formula: "Saldo FGTS × 20%",
          exemplo: "R$ 8.000 × 20% = R$ 1.600,00",
        },
      ],
      artigos: [
        { art: "Art. 477, CLT", descricao: "Prazo de pagamento: 10 dias corridos após a rescisão; multa de 1 salário por atraso" },
        { art: "Art. 487, CLT", descricao: "Aviso prévio: mínimo 30 dias; proporcional por Lei 12.506/2011" },
        { art: "Art. 18 §1°, Lei 8.036/90", descricao: "Multa de 40% FGTS na dispensa sem justa causa" },
        { art: "Art. 484-A, CLT", descricao: "Acordo rescisório: multa 20%, saque 80% FGTS, sem seguro-desemprego" },
        { art: "Art. 7°, XXI, CF/88", descricao: "Aviso prévio proporcional ao tempo de serviço" },
      ],
      dicas: [
        "Na dispensa SEM justa causa: saldo + aviso + férias + 1/3 + 13º + multa 40% FGTS",
        "Na dispensa COM justa causa: só saldo + férias vencidas + 1/3 (sem aviso, sem 13º prop., sem FGTS)",
        "No pedido de demissão: saldo + férias + 1/3 + 13º prop. (sem multa FGTS, sem seguro-desemprego)",
        "Prazo de pagamento: 10 dias corridos após a rescisão (art. 477 §6° CLT)",
        "Multa por atraso = 1 salário do empregado (art. 477 §8° CLT)",
      ],
      atencao: [
        "Aviso prévio trabalhado: conta como tempo de serviço para todos os cálculos (inclusive FGTS, férias prop. e 13° prop.)",
        "Aviso prévio indenizado: o período é PROJETADO — conta para FGTS, férias proporcionais e 13° proporcional (Súmula 305 TST)",
        "Contrato a prazo determinado rescindido antes do prazo pelo empregador: indenização do art. 479 CLT (50% da remuneração do período restante) — não é aviso prévio proporcional",
      ],
    },
  },
  {
    id: "c02",
    aula: "Aula 02",
    date: "20/03",
    titulo: "Rito Sumaríssimo",
    tag: "Rito",
    color: "border-l-cyan-500",
    icon: <Zap className="w-4 h-4 text-cyan-500" />,
    conteudo: {
      resumo: "Rito simplificado para causas até 40 SM (R$ 60.720 em 2026). Caracterizado pela audiência una (conciliação + instrução + julgamento) e celeridade processual.",
      formulas: [
        {
          nome: "Limite Sumaríssimo 2026",
          formula: "40 × R$ 1.518,00 = R$ 60.720,00",
          exemplo: "Valor da causa ≤ R$ 60.720 → sumaríssimo | > R$ 60.720 → ordinário",
        },
      ],
      artigos: [
        { art: "Art. 852-A, CLT", descricao: "Cabimento: causas até 40 SM; vedada citação por edital; entes públicos excluídos" },
        { art: "Art. 852-B, CLT", descricao: "Petição inicial: pedido certo e determinado com valor; nome e endereço do reclamado" },
        { art: "Art. 852-C, CLT", descricao: "Audiência una: abertura + tentativa de conciliação + instrução + julgamento" },
        { art: "Art. 852-E, CLT", descricao: "Instrução: até 2 testemunhas por parte; ouvidas na audiência" },
        { art: "Art. 847, CLT", descricao: "Defesa: após leitura da reclamação, 20 minutos para defesa oral ou escrita" },
        { art: "Art. 840 §1°, CLT", descricao: "Pedidos: certos, determinados e com indicação de valor (pós Reforma)" },
      ],
      dicas: [
        "Audiência una = conciliação + instrução + julgamento em uma só sessão",
        "Prazo para designação da audiência: 15 dias úteis da distribuição",
        "Defesa: 20 minutos após leitura da reclamação (oral ou escrita) — art. 847 + 852-C",
        "Máximo 2 testemunhas por parte",
        "Não admite citação por edital nem entes públicos (exceto CEF como gestora do FGTS)",
      ],
      atencao: [
        "Pedido ilíquido → extinção sem resolução do mérito no sumaríssimo (art. 852-B, I)",
        "Empregador doméstico: não excluído do sumaríssimo",
        "Sentença: lavrada na audiência; fundamentação pode ser simplificada",
      ],
    },
  },
  {
    id: "c03",
    aula: "Aula 03",
    date: "27/03",
    titulo: "Rito Ordinário",
    tag: "Rito",
    color: "border-l-cyan-500",
    icon: <Layers className="w-4 h-4 text-cyan-500" />,
    conteudo: {
      resumo: "Rito padrão para causas acima de 40 SM. Admite maior dilação probatória, pluralidade de audiências e fundamentação completa da sentença.",
      artigos: [
        { art: "Art. 840, CLT", descricao: "Petição inicial: qualificação, breve exposição dos fatos e pedido; pedidos com valor (pós Reforma 13.467/17)" },
        { art: "Art. 840 §1°, CLT", descricao: "Pedidos devem ser certos, determinados e com indicação de valor; ilíquidos apenas excepcionalmente (quando impossível calcular)" },
        { art: "Art. 840 §3°, CLT", descricao: "Condenação limitada aos pedidos formulados na petição inicial" },
        { art: "Art. 843, CLT", descricao: "Comparecimento à audiência; preposto com conhecimento do fato e poderes de conciliar" },
        { art: "Art. 844, CLT", descricao: "Não comparecimento: arquivamento (reclamante) ou revelia + confissão (reclamado)" },
        { art: "Art. 847, CLT", descricao: "Defesa oral ou escrita em 20 minutos após leitura da reclamação" },
        { art: "Art. 821, CLT", descricao: "Testemunhas: cada parte pode indicar até 3 testemunhas no rito ordinário (art. 821); no sumaríssimo, até 2 (art. 852-H §2°)" },
      ],
      dicas: [
        "Pós Reforma (Lei 13.467/17): pedidos devem ser individualizados com valor — art. 840 §1°",
        "Pedido ilíquido: admitido excepcionalmente quando for impossível calcular o valor na petição",
        "Revelia no processo do trabalho: presunção relativa (não absoluta) de veracidade dos fatos",
        "Preposto não precisa ser empregado desde 2017 (art. 843 §1° CLT pós-Reforma) — exceção: empregador doméstico e micro/pequeno empresário (Súmula 377 TST, ainda aplicável)",
        "Até 3 testemunhas por parte (rito ordinário — art. 821 CLT) × 2 por parte (rito sumaríssimo — art. 852-H §2° CLT)",
      ],
      atencao: [
        "ATENÇÃO OAB: indicar valor em cada pedido é obrigatório — ausência pode gerar extinção ou limitação da condenação",
        "Diferença chave: rito sumaríssimo = audiência una | rito ordinário = pode ter múltiplas audiências",
      ],
    },
  },
  {
    id: "c04",
    aula: "Aula 04",
    date: "03/04",
    titulo: "Peça Prática — Reclamação Trabalhista",
    tag: "Peça",
    color: "border-l-violet-500",
    icon: <FileText className="w-4 h-4 text-violet-500" />,
    conteudo: {
      resumo: "Estrutura de uma reclamação trabalhista (RT). Documento essencial para ingressar com ação na Justiça do Trabalho. O prazo prescricional é de 2 anos do término do contrato (5 anos durante o contrato).",
      artigos: [
        { art: "Art. 840, CLT", descricao: "Forma da petição inicial trabalhista; pode ser escrita ou verbal" },
        { art: "Art. 11, CLT", descricao: "Prescrição bienal: 2 anos após extinção do contrato; quinquenal: 5 anos no curso do contrato" },
        { art: "Art. 769, CLT", descricao: "Subsidiariedade do CPC ao processo do trabalho nos casos de omissão" },
        { art: "Art. 791-A, CLT", descricao: "Honorários advocatícios sucumbenciais no processo do trabalho (Reforma 2017)" },
        { art: "Art. 467, CLT", descricao: "Parcelas incontroversas devem ser pagas na primeira audiência + multa de 50%" },
      ],
      dicas: [
        "Estrutura da RT: Endereçamento → Qualificação das partes → Fatos → Fundamentos jurídicos → Pedidos → Valor da causa",
        "Pedidos: individualizados e com valor (art. 840 §1°) — incluir art. 467 (pagamento imediato + 50%) e art. 477 §8° (multa por atraso)",
        "Honorários: 5% a 15% sobre o valor da condenação — só advogado habilitado (art. 791-A CLT)",
        "Valor da causa: soma de todos os pedidos individuais",
        "Prazo: 2 anos da rescisão para ingressar; dentro do contrato: 5 anos retroativos",
      ],
      atencao: [
        "Condenação limitada aos pedidos da petição — não pleitear o que não quer (art. 840 §3°)",
        "Honorários sucumbenciais: mesmo beneficiário de gratuidade judiciária pode ser condenado (STF ADI 5766 — créditos obtidos no processo)",
        "Sempre pedir: juros (1% ao mês) + correção monetária (IPCA-E — Tema 1191 STF)",
      ],
    },
  },
  {
    id: "c05",
    aula: "Aula 05",
    date: "10/04",
    titulo: "Defesa do Reclamado — Contestação",
    tag: "Peça",
    color: "border-l-violet-500",
    icon: <Shield className="w-4 h-4 text-violet-500" />,
    conteudo: {
      resumo: "A contestação trabalhista é apresentada pelo reclamado na audiência. Deve ser completa, impugnando todos os pedidos sob pena de presunção de veracidade. Pode ser escrita ou oral.",
      artigos: [
        { art: "Art. 847, CLT", descricao: "Prazo: 20 minutos após leitura da reclamação; oral ou escrita" },
        { art: "Art. 848, CLT", descricao: "Juiz pode interrogar as partes após a apresentação da defesa" },
        { art: "Art. 341, CPC (subsidiário)", descricao: "Ônus do reclamado: impugnar especificadamente cada fato e pedido" },
        { art: "Art. 769, CLT", descricao: "CPC aplica-se subsidiariamente ao processo do trabalho" },
      ],
      dicas: [
        "Estrutura da contestação: Preliminares → Prejudiciais de mérito → Mérito → Impugnação aos pedidos",
        "Preliminares comuns: incompetência absoluta/relativa, inépcia da inicial, ilegitimidade, litispendência",
        "Sempre impugnar cada pedido — silêncio = presunção de veracidade (art. 341 CPC sub.)",
        "Exceção de incompetência relativa: petição apartada, 5 dias da notificação, ANTES da audiência (art. 800 CLT)",
        "Documentos: juntar na audiência junto com a contestação",
      ],
      atencao: [
        "Preposto: deve ter conhecimento dos fatos; não precisa ser empregado (pós-Reforma 2017)",
        "Confissão ficta por ausência: presunção relativa — o juiz pode afastá-la com prova documental",
        "Honorários de sucumbência: reclamado também pode ser favorecido se reclamante for parcialmente vencido",
      ],
    },
  },
  {
    id: "c06",
    aula: "Aula 06",
    date: "24/04",
    titulo: "Audiência Trabalhista",
    tag: "Processo",
    color: "border-l-purple-500",
    icon: <Gavel className="w-4 h-4 text-purple-500" />,
    conteudo: {
      resumo: "A audiência trabalhista pode ser una (sumaríssimo) ou fracionada (ordinário: conciliação → instrução → julgamento). O não comparecimento gera consequências processuais graves.",
      artigos: [
        { art: "Art. 843, CLT", descricao: "Comparecimento pessoal obrigatório; preposto com conhecimento dos fatos e poderes de conciliar" },
        { art: "Art. 844, CLT", descricao: "Não comparecimento do reclamante: arquivamento; do reclamado: revelia e confissão ficta" },
        { art: "Art. 846, CLT", descricao: "Proposta de conciliação: DUAS oportunidades — no início da audiência e antes do julgamento (após razões finais)" },
        { art: "Art. 849, CLT", descricao: "Instrução: inquirição de testemunhas e peritos, em sessão contínua salvo impossibilidade" },
        { art: "Art. 850, CLT", descricao: "Razões finais: orais ou escritas (10 minutos); EM SEGUIDA nova tentativa de conciliação antes da sentença" },
        { art: "Art. 852-C, CLT", descricao: "Sumaríssimo: audiência una — abertura, tentativa de conciliação, instrução e julgamento em uma sessão" },
      ],
      dicas: [
        "Sequência rito ordinário: 1ª audiência (conciliação, se frustrada → instrução) → razões finais → 2ª proposta de conciliação → sentença",
        "Sequência sumaríssimo: audiência única = tudo numa só sessão (art. 852-C CLT)",
        "Art. 467: na 1ª audiência, empregador paga incontroversas ou multa 50% sobre elas",
        "ATENÇÃO: as duas tentativas de conciliação são obrigatórias — ausência de uma pode gerar nulidade (art. 846 CLT)",
        "TRCT: não gera quitação geral — apenas das parcelas nele discriminadas (Súmula 330 TST)",
      ],
      atencao: [
        "Revelia trabalhista ≠ revelia cível: no trabalho, é presunção relativa (juiz pode afastá-la com prova documental — art. 844 §§ CLT + Súmula 74 TST)",
        "Preposto sem poderes de conciliar: equiparado à ausência — revelia ficta (Súmula 122 TST)",
        "Adiamento de audiência: admitido por 1 vez mediante motivo justificado; a segunda ausência sem justificativa é considerada abandono (reclamante) ou confissão (reclamado)",
      ],
    },
  },
  {
    id: "c07",
    aula: "Aula 07",
    date: "08/05",
    titulo: "Recursos no Processo do Trabalho",
    tag: "Processo",
    color: "border-l-purple-500",
    icon: <ArrowRight className="w-4 h-4 text-purple-500" />,
    conteudo: {
      resumo: "O processo do trabalho tem sistema recursal próprio. Os prazos são menores que no CPC. O depósito recursal é condição de admissibilidade para o empregador.",
      artigos: [
        { art: "Art. 893, CLT", descricao: "Sistema recursal trabalhista: RO, RR, embargos, agravo de instrumento, agravo de petição" },
        { art: "Art. 895, CLT", descricao: "Recurso Ordinário (RO): prazo 8 dias; da decisão de 1° instância (Vara → TRT)" },
        { art: "Art. 896, CLT", descricao: "Recurso de Revista (RR): prazo 8 dias; do TRT ao TST; violação à CF/lei federal ou divergência jurisprudencial" },
        { art: "Art. 897, CLT", descricao: "Agravo de petição (AP): na execução; agravo de instrumento: contra despacho denegatório de recurso" },
        { art: "Art. 899, CLT", descricao: "Depósito recursal: empregador; valor atualizado pelo TST periodicamente" },
      ],
      formulas: [
        {
          nome: "Prazo Recursal (regra geral)",
          formula: "8 dias ÚTEIS a contar da publicação/intimação (OJ 1 SDI-1 TST)",
          exemplo: "Publicação 6ª-feira → prazo começa na 2ª-feira útil seguinte (exclui sábados, domingos e feriados)",
        },
      ],
      dicas: [
        "Prazo recursal trabalhista: 8 dias ÚTEIS (regra geral — OJ 1 SDI-1 TST) — diferente do CPC (15 dias úteis)",
        "ATENÇÃO: os 8 dias são ÚTEIS no processo do trabalho — não corridos como no direito civil",
        "Depósito recursal: só para o EMPREGADOR; condiciona conhecimento do recurso",
        "Efeito suspensivo: RO não tem efeito suspensivo automático (execução provisória possível)",
        "Embargos de declaração: 5 dias; interrompem (não suspendem) o prazo dos demais recursos",
        "Recurso de Revista: pressuposto específico — transcendência (art. 896-A CLT)",
      ],
      atencao: [
        "Prazo em dobro para Fazenda Pública e MP: aplica-se ao processo do trabalho (Súmula 303 TST)",
        "Contagem de prazo: exclui o dia do início, inclui o dia do vencimento; prorroga para dia útil se recair em feriado",
        "Transcendência no RR: econômica, política, social ou jurídica — filtro obrigatório desde 2019",
      ],
    },
  },
  {
    id: "c08",
    aula: "Aula 08",
    date: "15/05",
    titulo: "Liquidação e Execução",
    tag: "Processo",
    color: "border-l-purple-500",
    icon: <Scale className="w-4 h-4 text-purple-500" />,
    conteudo: {
      resumo: "Após o trânsito em julgado (ou provisoriamente), inicia-se a execução trabalhista. A fase de liquidação apura o quantum debeatur. Após a Reforma 2017, a execução de ofício foi restringida.",
      artigos: [
        { art: "Art. 879, CLT", descricao: "Liquidação: por cálculo (mais comum), por arbitramento ou por artigos; impugnação em 8 dias úteis" },
        { art: "Art. 880, CLT", descricao: "Citação do executado: pagar em 48 horas ou garantir o juízo (penhora, seguro-garantia ou depósito)" },
        { art: "Art. 882, CLT", descricao: "Garantia do juízo: dinheiro > seguro-garantia > fiança bancária > penhora de bens" },
        { art: "Art. 884, CLT", descricao: "Embargos à execução: 5 dias após garantia do juízo; matérias limitadas (cumprimento, quitação, prescrição, nulidade)" },
        { art: "Art. 11-A, CLT", descricao: "Prescrição intercorrente: 2 anos de inércia do exequente na execução (Lei 13.467/17)" },
        { art: "Art. 878, CLT", descricao: "Execução de ofício pelo juiz: PÓS-REFORMA (Lei 13.467/17) somente quando não houver advogado constituído; com advogado, a parte deve requerer" },
      ],
      dicas: [
        "PONTO CRÍTICO — Art. 878 CLT pós-Reforma (Lei 13.467/17): execução de ofício APENAS quando não houver advogado constituído na causa; quando há advogado, a parte DEVE requerer a execução",
        "Antes da Reforma 2017: o juiz podia executar de ofício em qualquer caso — regra REVOGADA para processos com advogado",
        "Penhora: preferência por dinheiro → Bacenjud/Sisbajud (penhora online) antes dos demais bens",
        "Prescrição intercorrente: 2 anos de paralisação por inércia do exequente (art. 11-A CLT + Súmula 114 TST — ainda vigente formalmente)",
        "Liquidação por cálculos: mais comum; elaborada pela parte ou por perito contábil",
        "TRCT homologado não gera quitação de parcelas não discriminadas",
      ],
      atencao: [
        "Súmula 114 TST: prescrição intercorrente na execução — formalmente vigente, mas cancelamento foi proposto (divergência com art. 11-A CLT)",
        "Certidão negativa de débitos trabalhistas (CNDT): necessária para licitações públicas (Lei 12.440/2011)",
        "Fraude à execução: qualquer alienação após a citação presume-se em fraude",
      ],
    },
  },
  {
    id: "c09",
    aula: "Aula 09",
    date: "22/05",
    titulo: "Exceção de Incompetência",
    tag: "Prazo",
    color: "border-l-amber-500",
    icon: <Clock className="w-4 h-4 text-amber-500" />,
    conteudo: {
      resumo: "Mecanismo processual para arguir a incompetência relativa (territorial) do juízo. Pós-Reforma (Lei 13.467/17): prazo de 5 dias da notificação, por petição apartada, antes da audiência.",
      artigos: [
        { art: "Art. 800, CLT", descricao: "Exceção de incompetência: 5 dias do recebimento da notificação; petição apartada; ANTES da audiência (Lei 13.467/17)" },
        { art: "Art. 651, CLT", descricao: "Competência territorial: local da prestação dos serviços; agente ou viajante comercial: domicílio ou capital do Estado" },
        { art: "Art. 651 §2°, CLT", descricao: "Empregado brasileiro no exterior: competência do último domicílio no Brasil" },
        { art: "Art. 112, CPC (sub.)", descricao: "Incompetência relativa deve ser arguida pelo réu na contestação — no processo do trabalho, por petição apartada" },
      ],
      dicas: [
        "PRAZO PÓS-REFORMA: 5 dias do recebimento da notificação — prazo preclusivo (TST SDI-2)",
        "FORMA: petição apartada (não na contestação e não na audiência)",
        "MOMENTO: antes da audiência — perda do prazo = prorrogação da competência",
        "Incompetência absoluta: arguível a qualquer tempo, pelo juiz de ofício",
        "Competência territorial: local da prestação de serviços (regra geral); exceção: domicílio do empregado se mais favorável",
      ],
      atencao: [
        "PRÉ-REFORMA: exceção era oposta na própria audiência, antes da defesa — REGRA REVOGADA",
        "PÓS-REFORMA (art. 800 CLT/Lei 13.467/17): 5 dias da notificação, petição apartada, antes da audiência",
        "TST fixou prazo como preclusivo: não alegação no prazo = competência prorrogada (CC 10467-93.2019.5.13.0013)",
      ],
    },
  },
  {
    id: "c10",
    aula: "Aula 10",
    date: "29/05",
    titulo: "Prova no Processo do Trabalho",
    tag: "Processo",
    color: "border-l-purple-500",
    icon: <BookMarked className="w-4 h-4 text-purple-500" />,
    conteudo: {
      resumo: "O ônus da prova no processo do trabalho tem regras específicas: em geral, o reclamante prova os fatos constitutivos e o reclamado os fatos extintivos, modificativos e impeditivos. Há regras específicas para controle de ponto.",
      artigos: [
        { art: "Art. 818, CLT", descricao: "Ônus da prova: incumbe a quem alega (§1°); o juiz pode distribuir dinamicamente quando uma parte tiver maior facilidade de produzir a prova (§2° — pós Reforma)" },
        { art: "Art. 74 §2°, CLT", descricao: "Empregador com MAIS DE 20 empregados: obrigação de controle de ponto; ausência: presunção de veracidade da jornada alegada pelo empregado" },
        { art: "Atenção: Súmula 338, I TST", descricao: "Usa o critério de MAIS DE 10 trabalhadores para ônus do ponto — divergência com art. 74 §2° CLT (mais de 20). O TST mantém os 10 trabalhadores como patamar para presunção de jornada" },
        { art: "Art. 820, CLT", descricao: "Juiz pode ordenar prova de ofício; pode requisitar documentos a órgãos públicos" },
        { art: "Art. 825, CLT", descricao: "Testemunhas: partes devem comparecer independentemente de intimação" },
        { art: "Súmula 338 TST", descricao: "Controle de ponto: ônus do empregador (mais de 20 empregados); ausência = presunção de horas extras" },
        { art: "Súmula 212 TST", descricao: "Dispensa: ônus do empregador provar a justa causa ou rescisão indireta" },
      ],
      dicas: [
        "Ônus probatório: quem alega, prova — regra geral (art. 818 CLT)",
        "Inversão: empregador prova dispensa por justa causa (Súmula 212) e controle de ponto (Súmula 338)",
        "Prova documental: apresentada na audiência; documentos em poder do reclamado podem ser requisitados",
        "Prova testemunhal: até 3 por parte (ordinário) ou 2 (sumaríssimo); contraditadas antes do depoimento",
        "Confissão: interrogatório das partes pelo juiz; resposta evasiva = confissão ficta",
      ],
      atencao: [
        "Prova ilícita: inadmissível (art. 5° LVI CF/88) — gravação clandestina: posição ainda divergente no TST",
        "Prova emprestada: admitida se submetida ao contraditório no processo destinatário",
        "Perícia: obrigatória para insalubridade e periculosidade (art. 195 CLT)",
      ],
    },
  },
  {
    id: "c11",
    aula: "Aula 11",
    date: "05/06",
    titulo: "Sentença Trabalhista",
    tag: "Processo",
    color: "border-l-purple-500",
    icon: <Gavel className="w-4 h-4 text-purple-500" />,
    conteudo: {
      resumo: "A sentença trabalhista resolve o mérito (definitiva) ou extingue o processo sem resolução do mérito (terminativa). Estrutura: relatório + fundamentação + dispositivo (art. 832 CLT).",
      artigos: [
        { art: "Art. 831, CLT", descricao: "Julgamento: após instrução e razões finais; nova conciliação antes da sentença" },
        { art: "Art. 832, CLT", descricao: "Sentença: relatório sumário + motivos + conclusão + liquidação quando possível" },
        { art: "Art. 833, CLT", descricao: "Notificação da sentença: 48 horas após prolação; publicação no DJe" },
        { art: "Art. 836, CLT", descricao: "Nulidades processuais: só alegáveis se não for possível o aproveitamento do ato" },
        { art: "Art. 879 §1°, CLT", descricao: "Liquidação da sentença: por cálculos, arbitramento ou artigos; impugnação em 8 dias" },
      ],
      dicas: [
        "Sentença ultrapetita/extrapetita: nula — juiz não pode condenar além ou fora do pedido",
        "Dispositivo: parte mais importante — define o que o reclamado deve pagar",
        "Liquidação: cálculos apresentados pelo reclamante; impugnação do reclamado em 8 dias",
        "Coisa julgada material: impede rediscussão do mesmo objeto entre as mesmas partes",
        "Prazo recursal: 8 dias a partir da publicação/intimação da sentença",
      ],
      atencao: [
        "Sentença sumaríssima: fundamentação pode ser simplificada (art. 852-I CLT)",
        "Embargos de declaração: 5 dias; para sanar obscuridade, contradição, omissão ou erro material",
        "Remessa necessária (reexame obrigatório): só para condenações contra a Fazenda Pública acima de certos valores",
      ],
    },
  },
  {
    id: "c12",
    aula: "Aula 12",
    date: "12/06",
    titulo: "Prova do Grau 1 — Simulado",
    tag: "Prova",
    color: "border-l-red-500",
    icon: <Star className="w-4 h-4 text-red-500" />,
    conteudo: {
      resumo: "Avaliação do 1° grau — matérias cobradas: verbas rescisórias (cálculo), ritos sumaríssimo e ordinário, reclamação trabalhista, contestação, audiências, recursos, execução e provas.",
      artigos: [
        { art: "Art. 467, CLT", descricao: "Parcelas incontroversas + multa 50% — frequente na prova" },
        { art: "Art. 800, CLT", descricao: "Exceção de incompetência — 5 dias, petição apartada (pós-Reforma)" },
        { art: "Art. 840 §1°, CLT", descricao: "Pedido certo, determinado, com valor — frequente na OAB" },
        { art: "Art. 852-A, CLT", descricao: "Limite sumaríssimo: 40 SM" },
        { art: "Art. 11-A, CLT", descricao: "Prescrição intercorrente: 2 anos na execução" },
      ],
      dicas: [
        "FOCO NA PROVA: verbas por tipo de rescisão (tabela comparativa), exceção de incompetência pós-Reforma, pedido com valor obrigatório",
        "Use a Calculadora do app para treinar cálculos de verbas",
        "Sumaríssimo: limite, audiência una, defesa 20 min, máx 2 testemunhas",
        "Prescrição: 2 anos pós-contrato, 5 anos durante; intercorrente: 2 anos na execução",
        "Revise as Súmulas TST: 122, 212, 338, 377, 303",
      ],
      atencao: [
        "Não confundir: exceção de incompetência relativa (antes da audiência) × incompetência absoluta (a qualquer tempo)",
        "Pedido ilíquido no sumaríssimo: extinção sem resolução do mérito",
        "Preposto: não precisa ser empregado (art. 843 §1° CLT pós-Reforma) — exceção: empregado doméstico (LC 150) e micro/pequeno empresário (Súmula 377 TST, ainda vigente)",
      ],
    },
  },
  {
    id: "c13",
    aula: "Aula 13",
    date: "19/06",
    titulo: "Mandado de Segurança e HC na JT",
    tag: "Processo",
    color: "border-l-purple-500",
    icon: <Shield className="w-4 h-4 text-purple-500" />,
    conteudo: {
      resumo: "Ações constitucionais cabíveis na Justiça do Trabalho: MS contra ato de autoridade (juiz do trabalho), HC para tutela da liberdade de locomoção — cabível na JT principalmente em casos de prisão civil do depositário infiel (vedada pela SV 25 STF) ou do devedor de alimentos.",
      artigos: [
        { art: "Art. 5°, LXIX, CF/88", descricao: "Mandado de segurança: direito líquido e certo, ato de autoridade, não amparado por HC ou HD" },
        { art: "Lei 12.016/2009", descricao: "Regula o MS: prazo decadencial de 120 dias do ato coator; legitimidade ativa; liminar" },
        { art: "Art. 5°, LXVIII, CF/88", descricao: "Habeas Corpus: liberdade de locomoção; na JT: prisão do depositário infiel (vedada — Súmula Vinculante 25)" },
        { art: "Súm. Vinculante 25", descricao: "Ilícita a prisão civil do depositário infiel, qualquer que seja a modalidade do depósito" },
        { art: "OJ 92 SDI-2 TST", descricao: "MS contra decisão interlocutória: em regra não é cabível — aguardar sentença para recurso" },
      ],
      dicas: [
        "MS na JT: cabível contra ato do juiz que cause lesão a direito líquido e certo sem recurso adequado",
        "Prazo: 120 dias do ato coator (decadencial — não se interrompe nem se suspende)",
        "MS preventivo: para ato iminente + MS repressivo: para ato já praticado",
        "Competência: MS contra juiz de 1° grau → TRT; contra TRT → TST",
        "Liminar no MS: possível se presente fumus boni iuris + periculum in mora",
      ],
      atencao: [
        "MS não substitui recurso: se há recurso previsto com efeito suspensivo, MS é incabível",
        "Depositário infiel: prisão civil vedada (SV 25) — penhora permanece válida; só a prisão é vedada",
        "Prazo de 120 dias: decadencial — não se prorroga nem se suspende; ajuizado fora do prazo → extinção sem resolução do mérito",
      ],
    },
  },
  {
    id: "c14",
    aula: "Aula 14",
    date: "26/06",
    titulo: "Ação Rescisória",
    tag: "Processo",
    color: "border-l-purple-500",
    icon: <Gavel className="w-4 h-4 text-purple-500" />,
    conteudo: {
      resumo: "Ação rescisória desconstituí a coisa julgada nas hipóteses do art. 966 CPC + art. 836 CLT. Prazo de 2 anos do trânsito em julgado. Na JT: proposta no TRT ou TST.",
      artigos: [
        { art: "Art. 836, CLT", descricao: "AR na JT: aplica-se o art. 966 CPC subsidiariamente; prazo 2 anos do trânsito em julgado" },
        { art: "Art. 966, CPC", descricao: "Hipóteses: prevaricação/corrupção/concussão do juiz, ofensa à coisa julgada, documento novo, violação de norma jurídica, simulação/fraude, erro de fato" },
        { art: "Súmula 100 TST", descricao: "Prazo: 2 anos do trânsito em julgado da última decisão — inclui a do recurso" },
        { art: "Súmula 401 TST", descricao: "AR: o depósito prévio de 20% sobre o valor da causa não é exigido para entidades públicas e beneficiários da justiça gratuita" },
      ],
      dicas: [
        "Prazo: 2 anos do trânsito em julgado da última decisão proferida no processo (Súmula 100 TST)",
        "Competência: TRT rescinde decisão de 1° grau; TST rescinde decisão do TRT; TRT pleno ou OE: depende do regimento",
        "Depósito prévio: 20% do valor da causa — sanção processual, não taxa judiciária",
        "Hipótese mais cobrada na OAB: violação manifesta de norma jurídica (art. 966, V CPC)",
        "Não é recurso: é ação autônoma de impugnação",
      ],
      atencao: [
        "AR não interrompe nem suspende a execução da sentença rescindenda — para isso: pedido de tutela provisória",
        "Rescisória de rescisória: cabível (prazo: 2 anos da rescisória que transitou em julgado)",
        "Diferença: AR rescinde → ação rescisória | anulação → ação anulatória (atos de disposição de vontade)",
      ],
    },
  },
  {
    id: "c15",
    aula: "Aula 15",
    date: "07/08",
    titulo: "Embargos à Execução",
    tag: "Prazo",
    color: "border-l-amber-500",
    icon: <AlertCircle className="w-4 h-4 text-amber-500" />,
    conteudo: {
      resumo: "Meio de defesa na fase de execução trabalhista. Prazo de 5 dias após garantia do juízo (art. 884 CLT). Matérias limitadas: cumprimento da obrigação, quitação, prescrição ou nulidade da execução.",
      artigos: [
        { art: "Art. 884, CLT", descricao: "Embargos à execução: 5 dias após garantia do juízo; matérias restritas" },
        { art: "Art. 884 §1°, CLT", descricao: "Embargos de terceiro: garante ou fiador que garantiu o juízo — 5 dias" },
        { art: "Art. 897, 'a', CLT", descricao: "Recurso dos embargos: agravo de petição (AP) ao TRT — prazo 8 dias" },
        { art: "Art. 11-A, CLT", descricao: "Prescrição intercorrente: pode ser arguida em embargos ou de ofício pelo juiz" },
        { art: "Art. 884 §5°, CLT", descricao: "Desconsideração da personalidade jurídica: pode ser arguida em embargos de terceiro" },
      ],
      dicas: [
        "ORDEM: garantia do juízo (penhora/dinheiro/seguro) → 5 dias para embargar",
        "Matérias admitidas: cumprimento, quitação, prescrição, nulidade da execução ou do título",
        "Matérias vedadas em embargos: rediscussão do mérito (coisa julgada)",
        "Recurso dos embargos: agravo de petição (AP) ao TRT — prazo 8 dias",
        "Embargos de terceiro: para quem sofreu constrição sem ser parte na execução",
      ],
      atencao: [
        "Súmula 114 TST (prescrição intercorrente): formalmente vigente; cancelamento proposto por contradição com art. 11-A CLT — aguardar decisão formal",
        "IN 41/2018 TST: regula a Reforma Trabalhista na execução; aplicável subsidiariamente ao processo do trabalho",
        "Garantia do juízo: condição de admissibilidade dos embargos — sem garantia, não há embargos (salvo impenhorabilidade total)",
      ],
    },
  },
  {
    id: "c16",
    aula: "Aula 16",
    date: "14/08",
    titulo: "Desconsideração da Personalidade Jurídica (IDPJ)",
    tag: "Processo",
    color: "border-l-purple-500",
    icon: <Scale className="w-4 h-4 text-purple-500" />,
    conteudo: {
      resumo: "Incidente processual para redirecionar a execução aos sócios/administradores. Art. 855-A CLT regula o IDPJ trabalhista. Há divergência ativa no TST entre teoria maior (CC) e teoria menor (CDC/CLT).",
      artigos: [
        { art: "Art. 855-A, CLT", descricao: "IDPJ na JT: aplica-se o incidente do CPC; requerimento da parte — nunca de ofício" },
        { art: "Art. 855-A §1°, I, CLT", descricao: "Recurso: agravo de petição quando o IDPJ é na execução" },
        { art: "Art. 855-A §1°, II, CLT", descricao: "Recurso: agravo de instrumento quando na fase de conhecimento" },
        { art: "Art. 855-A §2°, CLT", descricao: "Suspensão do processo pelo prazo de 15 dias para defesa do sócio" },
        { art: "Art. 10-A, CLT", descricao: "Ex-sócio: responsável pelos débitos trabalhistas do período em que era sócio; proporcional à participação no capital" },
        { art: "Art. 50, CC", descricao: "Teoria maior: exige abuso da personalidade + desvio de finalidade OU confusão patrimonial" },
        { art: "Art. 28 §5°, CDC", descricao: "Teoria menor: mero inadimplemento autoriza a desconsideração" },
      ],
      dicas: [
        "IDPJ NUNCA de ofício — deve ser requerido pela parte (art. 855-A CLT)",
        "Prazo para defesa do sócio/administrador: 15 dias (art. 135, CPC subsidiário)",
        "Teoria menor (CDC): mero inadimplemento autoriza desconsideração — prevalece em muitos TRTs e 6ª Turma TST",
        "Teoria maior (CC, art. 50): exige abuso de personalidade — 8ª Turma TST",
        "DIVERGÊNCIA ATIVA NO TST: Tema 26 afetado em fev/2025; audiência pública nov/2025; sem decisão final",
        "Ex-sócio: responsável proporcionalmente ao período e participação (art. 10-A CLT)",
      ],
      atencao: [
        "Tema 26 TST: em julgamento — 6ª Turma = teoria menor | 8ª Turma = teoria maior | aguardar uniformização",
        "Recurso: agravo de petição (execução) ou agravo de instrumento (conhecimento) — art. 855-A §1° CLT",
        "Prazo suspensão: §2° art. 855-A = suspensão do processo por 15 dias para defesa",
      ],
    },
  },
  {
    id: "c17",
    aula: "Aula 17",
    date: "21/08",
    titulo: "Prova do Grau 2 — Simulado",
    tag: "Prova",
    color: "border-l-red-500",
    icon: <Star className="w-4 h-4 text-red-500" />,
    conteudo: {
      resumo: "Avaliação do 2° grau — matérias: recursos trabalhistas, execução, liquidação, embargos à execução, IDPJ, MS e HC, ação rescisória, sentença.",
      artigos: [
        { art: "Art. 855-A, CLT", descricao: "IDPJ: requerimento da parte; nunca de ofício; 15 dias para defesa" },
        { art: "Art. 884, CLT", descricao: "Embargos à execução: 5 dias após garantia do juízo" },
        { art: "Art. 11-A, CLT", descricao: "Prescrição intercorrente: 2 anos na execução" },
        { art: "Art. 966, CPC", descricao: "Ação rescisória: hipóteses; prazo 2 anos (Súmula 100 TST)" },
        { art: "Lei 12.016/2009 art. 23", descricao: "MS: prazo decadencial de 120 dias do ato coator" },
      ],
      dicas: [
        "FOCO NA PROVA: IDPJ (teoria menor × maior, Tema 26), embargos à execução (prazo + matérias), MS (prazo 120 dias), AR (prazo 2 anos)",
        "Diferença: embargos à execução (parte) × embargos de terceiro (não-parte afetada por penhora)",
        "Agravo de petição: recurso típico da execução trabalhista",
        "Prazo dos recursos trabalhistas: 8 dias (regra geral) — EDs: 5 dias",
        "IDPJ: nunca de ofício — ponto recorrente em provas",
      ],
      atencao: [
        "Tema 26 TST: estado atual = divergência (6ª turma × 8ª turma) — mencionar nas provas dissertativas",
        "Ação rescisória: não é recurso — é ação autônoma proposta no tribunal ad quem",
        "Diferença AR × Nulidade: AR ataca a coisa julgada | ação anulatória ataca atos de disposição de vontade",
      ],
    },
  },
  {
    id: "c18",
    aula: "Aula 18",
    date: "28/08",
    titulo: "Revisão Geral + OAB",
    tag: "OAB",
    color: "border-l-emerald-500",
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
    conteudo: {
      resumo: "Revisão final de todo o semestre com foco no Exame da OAB — 2ª fase Trabalhista. Peças mais cobradas: reclamação trabalhista, contestação, recurso ordinário.",
      artigos: [
        { art: "Art. 840, CLT", descricao: "Petição inicial — estrutura e requisitos pós-Reforma" },
        { art: "Art. 895, CLT", descricao: "Recurso Ordinário — prazo 8 dias; hipóteses" },
        { art: "Art. 467, CLT", descricao: "Parcelas incontroversas + 50%" },
        { art: "Art. 477, CLT", descricao: "Prazo rescisório: 10 dias; multa por atraso = 1 salário" },
        { art: "Art. 800, CLT", descricao: "Exceção de incompetência: 5 dias, petição apartada" },
      ],
      formulas: [
        {
          nome: "Checklist OAB 2ª Fase — Peça Trabalhista",
          formula: "Endereçamento + Qualificação + Fatos + Direito + Pedidos (com valores!) + Valor da causa + Requerimento de provas + Data/Assinatura",
        },
        {
          nome: "Tabela Rápida — Rescisão",
          formula: "SJC: saldo+AP+férias+1/3+13°prop+40%FGTS | CJC: saldo+férias venc | PD: saldo+férias+1/3+13°prop | RI: igual SJC",
        },
      ],
      dicas: [
        "OAB 2ª fase: sempre indicar base legal + valor em cada pedido + pedir art. 467 e art. 477 §8°",
        "Recurso Ordinário: prazo 8 dias; do reclamado = necessário depósito recursal",
        "Peça de maior incidência: Reclamação Trabalhista (65% das provas) → depois Contestação e RO",
        "Sempre incluir pedido de honorários advocatícios (art. 791-A CLT) — o percentual legal é de 5% a 15%; nas provas da OAB, costuma-se pleitear 15%",
        "Juros + correção: IPCA-E (Tema 1191 STF) + 1% a.m. de juros a partir do ajuizamento",
      ],
      atencao: [
        "Tema 26 TST (IDPJ): questão aberta — nas provas dissertativas, mencionar a divergência entre teoria menor (6ª Turma) e teoria maior (8ª Turma) e que aguarda uniformização",
        "Não esquecer na RT: art. 467 (incontroversas + 50%) + art. 477 §8° (multa atraso = 1 salário) + juros 1% a.m. + IPCA-E",
        "Seguro-desemprego: NÃO é pedido judicial na RT — é benefício requerido ao MTE/SINE; o que se pede na RT é a anotação da CTPS e a comunicação ao órgão competente",
      ],
    },
  },
];

// ─── Copy Button ──────────────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      onClick={handleCopy}
      className="ml-2 p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
      title="Copiar"
    >
      {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
    </button>
  );
}

// ─── Card Component ────────────────────────────────────────────────────────

function ColaCardItem({ card, index }: { card: ColaCard; index: number }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.025 }}
    >
      <Card className={cn("overflow-hidden border-l-4 transition-shadow", card.color, open && "shadow-md")}>
        <button
          onClick={() => setOpen(o => !o)}
          className="w-full p-4 flex items-center justify-between gap-3 hover:bg-muted/30 transition-colors text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0 w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
              {card.icon}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-muted-foreground">{card.aula} · {card.date}</span>
                <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", TAG_COLORS[card.tag])}>
                  {card.tag}
                </span>
              </div>
              <p className="font-semibold text-sm text-foreground mt-0.5 truncate">{card.titulo}</p>
            </div>
          </div>
          {open
            ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
            : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
          }
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-5 border-t border-border bg-muted/10 space-y-4 pt-4">
                {/* Resumo */}
                <p className="text-sm text-muted-foreground leading-relaxed">{card.conteudo.resumo}</p>

                {/* Fórmulas */}
                {card.conteudo.formulas && card.conteudo.formulas.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wide text-foreground mb-2 flex items-center gap-1">
                      <Calculator className="w-3.5 h-3.5 text-blue-500" /> Fórmulas
                    </h4>
                    <div className="space-y-2">
                      {card.conteudo.formulas.map((f, i) => (
                        <div key={i} className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">{f.nome}</p>
                            <CopyButton text={f.formula + (f.exemplo ? "\nEx: " + f.exemplo : "")} />
                          </div>
                          <p className="text-xs font-mono text-blue-800 dark:text-blue-200">{f.formula}</p>
                          {f.exemplo && (
                            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">Ex: {f.exemplo}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Base Legal */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wide text-foreground mb-2 flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> Base Legal
                  </h4>
                  <div className="space-y-1.5">
                    {card.conteudo.artigos.map((a, i) => (
                      <div key={i} className="flex gap-2 items-start">
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">{a.art}</span>
                        <span className="text-xs text-muted-foreground">{a.descricao}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dicas */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wide text-foreground mb-2 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-amber-500" /> Dicas de Prova
                  </h4>
                  <ul className="space-y-1.5">
                    {card.conteudo.dicas.map((d, i) => (
                      <li key={i} className="flex gap-2 items-start text-xs text-foreground">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Atenção */}
                {card.conteudo.atencao && card.conteudo.atencao.length > 0 && (
                  <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 border border-amber-200 dark:border-amber-800">
                    <h4 className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300 mb-2 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Atenção / Armadilhas
                    </h4>
                    <ul className="space-y-1.5">
                      {card.conteudo.atencao.map((a, i) => (
                        <li key={i} className="text-xs text-amber-800 dark:text-amber-200 flex gap-2 items-start">
                          <span className="shrink-0 mt-0.5">⚠️</span> {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────

const TAGS_FILTER: (Tag | "Todos")[] = ["Todos", "Cálculo", "Rito", "Peça", "Prazo", "OAB", "Prova", "CLT", "Processo"];

export default function ColaPage() {
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState<Tag | "Todos">("Todos");
  const [expandAll, setExpandAll] = useState(false);

  const filtered = COLA.filter(c => {
    const matchTag = activeTag === "Todos" || c.tag === activeTag;
    const q = search.toLowerCase();
    const matchSearch = q === "" ||
      c.titulo.toLowerCase().includes(q) ||
      c.aula.toLowerCase().includes(q) ||
      c.conteudo.resumo.toLowerCase().includes(q) ||
      c.conteudo.artigos.some(a => a.art.toLowerCase().includes(q) || a.descricao.toLowerCase().includes(q)) ||
      c.conteudo.dicas.some(d => d.toLowerCase().includes(q));
    return matchTag && matchSearch;
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-primary" />
            Cola do Semestre
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Referência rápida de todas as 18 aulas — fórmulas, artigos e dicas de prova
          </p>
        </div>
        <button
          onClick={() => setExpandAll(e => !e)}
          className="text-xs text-primary underline underline-offset-2 shrink-0 mt-1"
        >
          {expandAll ? "Fechar todos" : "Abrir todos"}
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar aula, artigo, fórmula ou dica..."
          className="pl-9"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Tag filters */}
      <div className="flex gap-2 flex-wrap">
        {TAGS_FILTER.map(tag => (
          <button
            key={tag}
            onClick={() => setActiveTag(tag)}
            className={cn(
              "text-xs px-3 py-1 rounded-full font-medium border transition-colors",
              activeTag === tag
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-muted text-muted-foreground border-border hover:border-primary/50"
            )}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>{filtered.length} de {COLA.length} aulas</span>
        <span>·</span>
        <span>{COLA.reduce((acc, c) => acc + c.conteudo.artigos.length, 0)} artigos mapeados</span>
        <span>·</span>
        <span>{COLA.filter(c => c.conteudo.formulas && c.conteudo.formulas.length > 0).reduce((acc, c) => acc + (c.conteudo.formulas?.length ?? 0), 0)} fórmulas</span>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {filtered.map((card, i) => (
          <ColaCardItem key={card.id} card={card} index={i} />
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Nenhuma aula encontrada para "{search}"</p>
          </div>
        )}
      </div>
    </div>
  );
}
