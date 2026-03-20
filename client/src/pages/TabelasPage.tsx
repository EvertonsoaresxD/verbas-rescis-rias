import { useState } from "react";
import { motion } from "framer-motion";
import {
  Table2, CheckCircle2, XCircle, AlertCircle, Clock, Calculator, Scale,
  FileText, Zap, ChevronDown, ChevronUp, BookOpen, Copy, Check
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// ─── Copy Button ──────────────────────────────────────────────────────────

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      className="ml-1.5 p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
      title="Copiar"
    >
      {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
    </button>
  );
}

// ─── Section Wrapper ──────────────────────────────────────────────────────

function Section({ title, icon, children, defaultOpen = true }: {
  title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card className="overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full p-4 flex items-center justify-between gap-3 hover:bg-muted/20 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          {icon}
          <h2 className="font-bold text-sm text-foreground">{title}</h2>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="border-t border-border"
        >
          {children}
        </motion.div>
      )}
    </Card>
  );
}

// ─── Rescisão Table ────────────────────────────────────────────────────────

const VERBAS = [
  { nome: "Saldo de Salário", icon: "💰", sjc: true, cjc: true, pd: true, ri: true, ac: true, pt: true },
  { nome: "Aviso Prévio", icon: "📣", sjc: "✔ Indenizado", cjc: false, pd: "✔ Cumprido", ri: "✔ Indenizado", ac: "50% Indenizado", pt: "✔ Proporcional" },
  { nome: "Férias Vencidas + 1/3", icon: "🏖️", sjc: true, cjc: true, pd: true, ri: true, ac: true, pt: true },
  { nome: "Férias Proporcionais + 1/3", icon: "🏖️", sjc: true, cjc: false, pd: true, ri: true, ac: true, pt: true },
  { nome: "13° Proporcional", icon: "🎁", sjc: true, cjc: false, pd: true, ri: true, ac: true, pt: true },
  { nome: "Multa 40% FGTS", icon: "📊", sjc: true, cjc: false, pd: false, ri: true, ac: "20%", pt: false },
  { nome: "Saque do FGTS", icon: "🏦", sjc: "100%", cjc: false, pd: false, ri: "100%", ac: "80%", pt: false },
  { nome: "Seguro-Desemprego", icon: "🛡️", sjc: true, cjc: false, pd: false, ri: true, ac: false, pt: false },
];

function VerbaCell({ val }: { val: boolean | string }) {
  if (val === true) return <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />;
  if (val === false) return <XCircle className="w-4 h-4 text-red-400 mx-auto" />;
  return <span className="text-xs font-medium text-amber-600 dark:text-amber-400">{val as string}</span>;
}

function RescisaoTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-muted/50">
            <th className="text-left p-3 font-semibold text-muted-foreground min-w-[160px]">Verba</th>
            <th className="p-3 font-semibold text-center text-blue-600">SJC</th>
            <th className="p-3 font-semibold text-center text-red-600">CJC</th>
            <th className="p-3 font-semibold text-center text-amber-600">PD</th>
            <th className="p-3 font-semibold text-center text-purple-600">RI</th>
            <th className="p-3 font-semibold text-center text-emerald-600">AC</th>
            <th className="p-3 font-semibold text-center text-cyan-600">PT</th>
          </tr>
          <tr className="bg-muted/30 text-[10px] text-muted-foreground">
            <td className="p-1 px-3"></td>
            <td className="p-1 text-center">Sem Justa Causa</td>
            <td className="p-1 text-center">Com Justa Causa</td>
            <td className="p-1 text-center">Pedido Demissão</td>
            <td className="p-1 text-center">Rescisão Indireta</td>
            <td className="p-1 text-center">Acordo 484-A</td>
            <td className="p-1 text-center">Prazo Determinado</td>
          </tr>
        </thead>
        <tbody>
          {VERBAS.map((v, i) => (
            <tr key={i} className={cn("border-t border-border", i % 2 === 0 ? "" : "bg-muted/20")}>
              <td className="p-3 font-medium text-foreground">
                <span className="mr-1.5">{v.icon}</span>{v.nome}
              </td>
              <td className="p-3 text-center"><VerbaCell val={v.sjc} /></td>
              <td className="p-3 text-center"><VerbaCell val={v.cjc} /></td>
              <td className="p-3 text-center"><VerbaCell val={v.pd} /></td>
              <td className="p-3 text-center"><VerbaCell val={v.ri} /></td>
              <td className="p-3 text-center"><VerbaCell val={v.ac} /></td>
              <td className="p-3 text-center"><VerbaCell val={v.pt} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="p-3 text-xs text-muted-foreground bg-muted/20 border-t border-border flex flex-wrap gap-3">
        <span><strong>SJC</strong> = Dispensa sem justa causa</span>
        <span><strong>CJC</strong> = Dispensa com justa causa</span>
        <span><strong>PD</strong> = Pedido de demissão</span>
        <span><strong>RI</strong> = Rescisão indireta</span>
        <span><strong>AC</strong> = Acordo art. 484-A</span>
        <span><strong>PT</strong> = Prazo determinado</span>
      </div>
    </div>
  );
}

// ─── Ritos Table ──────────────────────────────────────────────────────────

const RITOS = [
  { aspecto: "Valor da causa", sumarisimo: "Até 40 SM (R$ 60.720 em 2026)", ordinario: "Acima de 40 SM" },
  { aspecto: "Audiência", sumarisimo: "Una: conciliação + instrução + sentença", ordinario: "Pode ser fracionada em múltiplas sessões" },
  { aspecto: "Defesa do reclamado", sumarisimo: "20 min — oral ou escrita (art. 847 + 852-C)", ordinario: "20 min — oral ou escrita (art. 847)" },
  { aspecto: "Testemunhas", sumarisimo: "Até 2 por parte", ordinario: "Até 3 por parte" },
  { aspecto: "Prazo para audiência", sumarisimo: "15 dias úteis da distribuição", ordinario: "Sem prazo fixo — conforme pauta" },
  { aspecto: "Pedido ilíquido", sumarisimo: "❌ Extinção sem resolução do mérito", ordinario: "⚠️ Admitido excepcionalmente (quando impossível calcular)" },
  { aspecto: "Citação por edital", sumarisimo: "❌ Vedada (art. 852-A, §1°)", ordinario: "✔ Admitida" },
  { aspecto: "Entes públicos", sumarisimo: "❌ Excluídos (exceto CEF/FGTS)", ordinario: "✔ Admitidos" },
  { aspecto: "Sentença", sumarisimo: "Na audiência; fundamentação simplificada", ordinario: "Até 5 dias; fundamentação completa" },
  { aspecto: "Prazo recursal", sumarisimo: "8 dias ÚTEIS para Recurso Ordinário (OJ 1 SDI-1 TST)", ordinario: "8 dias ÚTEIS para Recurso Ordinário (OJ 1 SDI-1 TST)" },
  { aspecto: "Base legal", sumarisimo: "Arts. 852-A a 852-I, CLT", ordinario: "Arts. 840 a 852, CLT" },
];

function RitosTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-muted/50">
            <th className="text-left p-3 font-semibold text-muted-foreground min-w-[140px]">Aspecto</th>
            <th className="p-3 font-semibold text-cyan-600 text-left">⚡ Sumaríssimo</th>
            <th className="p-3 font-semibold text-indigo-600 text-left">📋 Ordinário</th>
          </tr>
        </thead>
        <tbody>
          {RITOS.map((r, i) => (
            <tr key={i} className={cn("border-t border-border", i % 2 === 0 ? "" : "bg-muted/20")}>
              <td className="p-3 font-semibold text-foreground">{r.aspecto}</td>
              <td className="p-3 text-muted-foreground">{r.sumarisimo}</td>
              <td className="p-3 text-muted-foreground">{r.ordinario}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Prazos Table ─────────────────────────────────────────────────────────

const PRAZOS = [
  { ato: "Pagamento de verbas rescisórias", prazo: "10 dias corridos após a rescisão", base: "Art. 477 §6°, CLT", urgente: true },
  { ato: "Multa por atraso no pagamento", prazo: "1 salário do empregado", base: "Art. 477 §8°, CLT", urgente: true },
  { ato: "Propositura de Reclamação Trabalhista", prazo: "2 anos do término do contrato", base: "Art. 11, CLT", urgente: false },
  { ato: "Prescrição quinquenal (durante contrato)", prazo: "5 anos retroativos ao pedido", base: "Art. 11, CLT", urgente: false },
  { ato: "Exceção de incompetência (pós-Reforma)", prazo: "5 dias do recebimento da notificação", base: "Art. 800, CLT", urgente: true },
  { ato: "Defesa na audiência (contestação oral)", prazo: "20 minutos após leitura da reclamação", base: "Art. 847, CLT", urgente: true },
  { ato: "Recurso Ordinário (RO)", prazo: "8 dias ÚTEIS da publicação", base: "Art. 895, CLT + OJ 1 SDI-1 TST", urgente: true },
  { ato: "Recurso de Revista (RR)", prazo: "8 dias ÚTEIS", base: "Art. 896, CLT + OJ 1 SDI-1 TST", urgente: false },
  { ato: "Embargos de Declaração", prazo: "5 dias ÚTEIS (interrompem o prazo do próximo recurso)", base: "Art. 897-A, CLT", urgente: false },
  { ato: "Impugnação de cálculos (liquidação)", prazo: "8 dias ÚTEIS", base: "Art. 879 §2°, CLT", urgente: false },
  { ato: "Embargos à execução (após garantia do juízo)", prazo: "5 dias da garantia do juízo", base: "Art. 884, CLT", urgente: true },
  { ato: "Agravo de Petição (AP)", prazo: "8 dias ÚTEIS", base: "Art. 897, CLT", urgente: false },
  { ato: "Mandado de Segurança", prazo: "120 dias do ato coator (decadencial)", base: "Lei 12.016/2009, art. 23", urgente: true },
  { ato: "Ação Rescisória", prazo: "2 anos do trânsito em julgado da última decisão", base: "Súmula 100, TST", urgente: false },
  { ato: "Prescrição intercorrente (execução)", prazo: "2 anos de inércia do exequente", base: "Art. 11-A, CLT", urgente: false },
  { ato: "Defesa no IDPJ (sócio citado)", prazo: "15 dias (art. 135 CPC sub.)", base: "Art. 855-A §2°, CLT", urgente: false },
  { ato: "Homologação de rescisão", prazo: "10 dias após a rescisão", base: "Art. 477 §6°, CLT", urgente: false },
];

function PrazosTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-muted/50">
            <th className="text-left p-3 font-semibold text-muted-foreground min-w-[200px]">Ato Processual</th>
            <th className="p-3 font-semibold text-muted-foreground text-center min-w-[120px]">Prazo</th>
            <th className="p-3 font-semibold text-muted-foreground text-left min-w-[140px]">Base Legal</th>
          </tr>
        </thead>
        <tbody>
          {PRAZOS.map((p, i) => (
            <tr key={i} className={cn("border-t border-border", i % 2 === 0 ? "" : "bg-muted/20")}>
              <td className="p-3 font-medium text-foreground flex items-start gap-1.5">
                {p.urgente && <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />}
                {p.ato}
              </td>
              <td className="p-3 text-center font-bold text-primary">{p.prazo}</td>
              <td className="p-3 text-muted-foreground text-indigo-600 dark:text-indigo-400 font-medium">{p.base}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Fórmulas Table ───────────────────────────────────────────────────────

const FORMULAS = [
  {
    grupo: "Verbas Rescisórias",
    color: "text-blue-600",
    items: [
      { nome: "Saldo de Salário", formula: "Salário ÷ 30 × dias trabalhados no mês da rescisão", exemplo: "R$ 3.000 ÷ 30 × 15 = R$ 1.500,00" },
      { nome: "Aviso Prévio Proporcional", formula: "30 + (3 × anos completos) — máx. 90 dias", exemplo: "5 anos: 30 + 15 = 45 dias" },
      { nome: "Aviso Prévio Indenizado", formula: "Salário ÷ 30 × dias de aviso", exemplo: "R$ 3.000 ÷ 30 × 45 = R$ 4.500,00" },
      { nome: "Férias Vencidas + 1/3", formula: "(Salário × 4/3)", exemplo: "R$ 3.000 × 4/3 = R$ 4.000,00" },
      { nome: "Férias Proporcionais + 1/3", formula: "(Salário × 4/3) ÷ 12 × meses do período aquisitivo", exemplo: "R$ 4.000 ÷ 12 × 8 = R$ 2.666,67" },
      { nome: "13° Proporcional", formula: "Salário ÷ 12 × meses trabalhados no ano", exemplo: "R$ 3.000 ÷ 12 × 5 = R$ 1.250,00" },
      { nome: "Multa FGTS (SJC)", formula: "Saldo FGTS × 40%", exemplo: "R$ 8.000 × 0,40 = R$ 3.200,00" },
      { nome: "Multa FGTS (Acordo 484-A)", formula: "Saldo FGTS × 20%", exemplo: "R$ 8.000 × 0,20 = R$ 1.600,00" },
      { nome: "Depósito FGTS Mensal", formula: "Salário bruto × 8% (ou 2% jovem aprendiz)", exemplo: "R$ 3.000 × 0,08 = R$ 240,00/mês" },
    ],
  },
  {
    grupo: "Limite de Rito",
    color: "text-cyan-600",
    items: [
      { nome: "Limite Sumaríssimo 2026", formula: "40 × R$ 1.518,00 (SM 2026)", exemplo: "= R$ 60.720,00 — acima: ordinário" },
      { nome: "Salário Mínimo 2026", formula: "R$ 1.518,00", exemplo: "Base para cálculos de limite de rito e FGTS mínimo" },
    ],
  },
  {
    grupo: "Adicionais",
    color: "text-violet-600",
    items: [
      { nome: "Hora Extra (50%) — mensalista 8h", formula: "Salário ÷ 220h × 1,50", exemplo: "R$ 3.000 ÷ 220 × 1,50 = R$ 20,45/hora | Obs: 220h = 8h × 22 dias úteis (jornada 44h semanais)" },
      { nome: "Adicional Noturno (20%)", formula: "Valor da hora diurna × 1,20", exemplo: "R$ 13,64/h diurna × 1,20 = R$ 16,36/hora noturna" },
      { nome: "Hora Noturna Reduzida", formula: "1 hora noturna = 52min30seg (relógio)", exemplo: "Das 22h às 05h = 7h de relógio = 8h noturnas" },
      { nome: "Insalubridade (grau máximo)", formula: "40% do SM nacional", exemplo: "0,40 × R$ 1.518 = R$ 607,20" },
      { nome: "Insalubridade (grau médio)", formula: "20% do SM nacional", exemplo: "0,20 × R$ 1.518 = R$ 303,60" },
      { nome: "Insalubridade (grau mínimo)", formula: "10% do SM nacional", exemplo: "0,10 × R$ 1.518 = R$ 151,80" },
      { nome: "Periculosidade", formula: "30% sobre o salário-base (sem adicionais)", exemplo: "R$ 3.000 × 0,30 = R$ 900,00" },
    ],
  },
  {
    grupo: "Penalidades e Correção",
    color: "text-red-600",
    items: [
      { nome: "Multa art. 467 (incontroversas)", formula: "Valor da parcela incontrovérsa × 50%", exemplo: "R$ 2.000 × 0,50 = R$ 1.000,00 de multa" },
      { nome: "Multa art. 477 §8° (atraso no pagamento)", formula: "1 × salário do empregado (salvo mora do empregado)", exemplo: "Pagou com atraso e salário era R$ 3.000 → multa = R$ 3.000" },
      { nome: "Juros de Mora (execução)", formula: "1% ao mês sobre o principal", exemplo: "12 meses: 12% ao ano" },
      { nome: "Correção Monetária", formula: "IPCA-E (acumulado — Tema 1191 STF)", exemplo: "Índice acumulado desde o vencimento de cada parcela" },
    ],
  },
];

function FormulasTable() {
  return (
    <div className="space-y-4 p-4">
      {FORMULAS.map(grupo => (
        <div key={grupo.grupo}>
          <h3 className={cn("text-xs font-bold uppercase tracking-wide mb-2", grupo.color)}>{grupo.grupo}</h3>
          <div className="space-y-2">
            {grupo.items.map((item, i) => (
              <div key={i} className="bg-muted/30 rounded-lg p-3 border border-border">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-foreground">{item.nome}</p>
                  <CopyBtn text={item.formula + (item.exemplo ? "\nEx: " + item.exemplo : "")} />
                </div>
                <p className="text-xs font-mono text-primary mt-1">{item.formula}</p>
                {item.exemplo && (
                  <p className="text-xs text-muted-foreground mt-0.5">💡 {item.exemplo}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Súmulas Table ────────────────────────────────────────────────────────

const SUMULAS = [
  { num: "Súmula 60 TST", assunto: "Adicional Noturno", texto: "Integra o salário e a remuneração o adicional noturno pago com habitualidade." },
  { num: "Súmula 100 TST", assunto: "Prazo AR", texto: "Prazo de 2 anos para ação rescisória, contados do trânsito em julgado da última decisão no processo." },
  { num: "Súmula 114 TST", assunto: "Prescrição intercorrente", texto: "Formalmente vigente — prescrição intercorrente na execução trabalhista. Cancelamento proposto (contradição com art. 11-A CLT) mas ainda não efetivado por resolução.", destaque: true },
  { num: "Súmula 122 TST", assunto: "Preposto sem poderes", texto: "A reclamada, ausente à audiência de instrução e julgamento sem justificativa ou representada por preposto sem poderes para conciliar, é revel." },
  { num: "Súmula 212 TST", assunto: "Ônus da prova — dispensa", texto: "O ônus de provar o término do contrato de trabalho, quando negados a prestação de serviços e o despedimento, é do empregador." },
  { num: "Súmula 303 TST", assunto: "Prazo Fazenda Pública", texto: "A Fazenda Pública, quando condenada subsidiariamente nos processos trabalhistas, sujeita-se aos mesmos prazos dos demais litigantes. Obs.: o prazo em dobro para RECORRER e em quádruplo para CONTESTAR é aplicado via CPC (art. 183) somente quando a Fazenda for parte direta; no processo do trabalho, prevalece a aplicação do prazo em dobro para recurso (OJ 7 SDI-2 TST).", destaque: true },
  { num: "Súmula 338 TST", assunto: "Ponto — ônus do empregador", texto: "É ônus do empregador com MAIS DE 10 trabalhadores o registro do horário de trabalho; ausente ou inválido: presunção relativa de veracidade da jornada alegada. ATENÇÃO: art. 74 §2° CLT usa 'mais de 20 empregados' — divergência com a Súmula 338 que usa '10 trabalhadores'. TST mantém o patamar menor (10) para fins de prova.", destaque: true },
  { num: "Súmula 377 TST", assunto: "Preposto empregado", texto: "Exceto quanto à reclamação de empregado doméstico, ou contra micro ou pequeno empresário, o preposto deve ser necessariamente empregado da reclamada (REVOGADA pela Lei 13.467/17 — preposto não precisa mais ser empregado)", destaque: true },
  { num: "Súmula 401 TST", assunto: "Depósito prévio AR", texto: "O beneficiário da justiça gratuita não está isento do depósito de 20% para ação rescisória." },
  { num: "Súm. Vinculante 25 STF", assunto: "Depositário infiel", texto: "É ilícita a prisão civil de depositário infiel, qualquer que seja a modalidade do depósito." },
];

function SumulasTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-muted/50">
            <th className="text-left p-3 font-semibold text-muted-foreground min-w-[120px]">Súmula</th>
            <th className="text-left p-3 font-semibold text-muted-foreground min-w-[120px]">Assunto</th>
            <th className="text-left p-3 font-semibold text-muted-foreground">Enunciado (resumido)</th>
          </tr>
        </thead>
        <tbody>
          {SUMULAS.map((s, i) => (
            <tr key={i} className={cn("border-t border-border", s.destaque ? "bg-amber-50 dark:bg-amber-900/10" : i % 2 === 0 ? "" : "bg-muted/20")}>
              <td className="p-3 font-bold text-primary">{s.num}</td>
              <td className="p-3 font-medium text-foreground">{s.assunto}</td>
              <td className="p-3 text-muted-foreground leading-relaxed">
                {s.destaque && <AlertCircle className="w-3.5 h-3.5 text-amber-500 inline mr-1" />}
                {s.texto}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Recursos Table ───────────────────────────────────────────────────────

const RECURSOS = [
  { nome: "Recurso Ordinário (RO)", prazo: "8 dias", origem: "Vara do Trabalho", destino: "TRT", deposito: "✔ Empregador", base: "Art. 895, CLT" },
  { nome: "Recurso de Revista (RR)", prazo: "8 dias", origem: "TRT", destino: "TST", deposito: "✔ Empregador", base: "Art. 896, CLT" },
  { nome: "Agravo de Instrumento (AI)", prazo: "8 dias", origem: "Vara/TRT", destino: "TRT/TST", deposito: "50% depósito principal", base: "Art. 897, b, CLT" },
  { nome: "Agravo de Petição (AP)", prazo: "8 dias", origem: "Vara (execução)", destino: "TRT", deposito: "❌ Não exige", base: "Art. 897, a, CLT" },
  { nome: "Embargos de Declaração (ED)", prazo: "5 dias", origem: "Qualquer instância", destino: "Mesmo órgão", deposito: "❌ Não exige", base: "Art. 897-A, CLT" },
  { nome: "Embargos (SDI-1 TST)", prazo: "8 dias", origem: "Turma TST", destino: "SDI-1", deposito: "✔ Atualização", base: "Art. 894, II, CLT" },
  { nome: "Agravo (STF/STJ — RE/RR)", prazo: "15 dias", origem: "TST", destino: "STF/STJ", deposito: "Regulamentação própria", base: "Art. 102, III, CF/88" },
];

function RecursosTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-muted/50">
            <th className="text-left p-3 font-semibold text-muted-foreground">Recurso</th>
            <th className="text-center p-3 font-semibold text-muted-foreground">Prazo</th>
            <th className="text-left p-3 font-semibold text-muted-foreground">Origem → Destino</th>
            <th className="text-left p-3 font-semibold text-muted-foreground">Depósito Recursal</th>
            <th className="text-left p-3 font-semibold text-muted-foreground">Base</th>
          </tr>
        </thead>
        <tbody>
          {RECURSOS.map((r, i) => (
            <tr key={i} className={cn("border-t border-border", i % 2 === 0 ? "" : "bg-muted/20")}>
              <td className="p-3 font-semibold text-foreground">{r.nome}</td>
              <td className="p-3 text-center font-bold text-primary">{r.prazo}</td>
              <td className="p-3 text-muted-foreground">{r.origem} → {r.destino}</td>
              <td className="p-3 text-muted-foreground">{r.deposito}</td>
              <td className="p-3 text-indigo-600 dark:text-indigo-400 font-medium">{r.base}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────

export default function TabelasPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Table2 className="w-5 h-5 text-primary" />
          Tabelas de Referência
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Consulta rápida: verbas por tipo de rescisão, prazos, fórmulas, súmulas e recursos
        </p>
      </div>

      <div className="space-y-4">
        {/* Verbas por Tipo */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Section title="Verbas por Tipo de Rescisão" icon={<Calculator className="w-4 h-4 text-blue-500" />}>
            <RescisaoTable />
          </Section>
        </motion.div>

        {/* Ritos */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Section title="Sumaríssimo × Ordinário" icon={<Zap className="w-4 h-4 text-cyan-500" />}>
            <RitosTable />
          </Section>
        </motion.div>

        {/* Fórmulas */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Section title="Fórmulas de Cálculo" icon={<Calculator className="w-4 h-4 text-violet-500" />}>
            <FormulasTable />
          </Section>
        </motion.div>

        {/* Prazos */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Section title="Prazos Processuais" icon={<Clock className="w-4 h-4 text-amber-500" />}>
            <PrazosTable />
          </Section>
        </motion.div>

        {/* Recursos */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Section title="Sistema Recursal Trabalhista" icon={<Scale className="w-4 h-4 text-purple-500" />}>
            <RecursosTable />
          </Section>
        </motion.div>

        {/* Súmulas */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Section title="Súmulas Importantes — TST e STF" icon={<BookOpen className="w-4 h-4 text-emerald-500" />}>
            <SumulasTable />
          </Section>
        </motion.div>
      </div>

      {/* Footer note */}
      <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3 border border-border">
        <AlertCircle className="w-3.5 h-3.5 inline text-amber-500 mr-1" />
        <strong>Atualizado para 2026:</strong> SM = R$ 1.518,00 | Limite sumaríssimo = R$ 60.720 | Reforma Trabalhista Lei 13.467/17 aplicada | Tema 26 TST em julgamento (IDPJ) | Correção monetária: IPCA-E (Tema 1191 STF) | Prazos recursais: 8 dias ÚTEIS (OJ 1 SDI-1 TST) | Execução de ofício: somente sem advogado (art. 878 CLT pós-Reforma)
      </div>
    </div>
  );
}
