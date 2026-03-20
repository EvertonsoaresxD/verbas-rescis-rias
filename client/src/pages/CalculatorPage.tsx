import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { calcularVerbas, CalculationInput, CalculationResult, TERMINATION_LABELS, TerminationType } from "@/lib/calculations";
import { useGame } from "@/lib/gameContext";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Calculator, ChevronDown, ChevronUp, AlertTriangle, CheckCircle2, Info,
  FileText, Download, Save, Plus, Minus, Scale
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const schema = z.object({
  admissionDate: z.string().min(1, "Informe a data de admissão"),
  terminationDate: z.string().min(1, "Informe a data de demissão"),
  salary: z.union([z.number(), z.nan()]).refine(v => typeof v === 'number' && !isNaN(v) && v > 0, { message: "Informe o salário" }),
  terminationType: z.enum(["sem_justa_causa", "com_justa_causa", "pedido_demissao", "rescisao_indireta", "acordo", "prazo_determinado"]),
  lastVacationDate: z.string().optional(),
  fgtsBalance: z.union([z.number(), z.nan()]).optional().transform(v => (v === undefined || isNaN(v as number)) ? undefined : v as number),
  overtime: z.union([z.number(), z.nan()]).optional().transform(v => (v === undefined || isNaN(v as number)) ? undefined : v as number),
  nightShift: z.union([z.number(), z.nan()]).optional().transform(v => (v === undefined || isNaN(v as number)) ? undefined : v as number),
  otherBenefits: z.union([z.number(), z.nan()]).optional().transform(v => (v === undefined || isNaN(v as number)) ? undefined : v as number),
  employee: z.string().optional(),
  employer: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function CalculatorPage() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [showExtras, setShowExtras] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const startTimeRef = useRef<number>(0);
  const { addXP, completeCalculation, recordFastCalc } = useGame();
  const { toast } = useToast();
  const resultRef = useRef<HTMLDivElement>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      terminationType: "sem_justa_causa",
      salary: undefined,
    },
  });

  const toggleItem = (name: string) => {
    const next = new Set(expandedItems);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    setExpandedItems(next);
  };

  const onSubmit = (data: FormData) => {
    if (startTimeRef.current === 0) {
      startTimeRef.current = Date.now();
    }
    setIsCalculating(true);

    setTimeout(() => {
      const input: CalculationInput = {
        admissionDate: data.admissionDate,
        terminationDate: data.terminationDate,
        salary: data.salary,
        terminationType: data.terminationType as TerminationType,
        lastVacationDate: data.lastVacationDate || undefined,
        fgtsBalance: data.fgtsBalance || undefined,
        overtime: data.overtime || undefined,
        nightShift: data.nightShift || undefined,
        otherBenefits: data.otherBenefits || undefined,
      };

      const res = calcularVerbas(input);
      setResult(res);
      setIsCalculating(false);

      const elapsed = Date.now() - startTimeRef.current;
      recordFastCalc(elapsed);

      addXP(10);
      completeCalculation({
        date: new Date().toISOString(),
        terminationType: TERMINATION_LABELS[data.terminationType as TerminationType],
        total: res.total,
        procedureType: res.procedureType,
        xpEarned: 10,
        timeSpent: Math.floor(elapsed / 1000),
      });

      toast({ title: "+10 XP ganhos!", description: "Cálculo realizado com sucesso." });

      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }, 800);
  };

  const exportJSON = () => {
    if (!result) return;
    const data = {
      calculation: {
        date: format(new Date(), "yyyy-MM-dd"),
        terminationType: form.getValues("terminationType"),
        salary: form.getValues("salary"),
        verbas: result.verbas.map(v => ({
          name: v.name,
          value: v.value,
          legal: v.legalBasis,
        })),
        total: result.total,
        procedureType: result.procedureType,
      }
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `verbas-rescisórias-${Date.now()}.json`;
    a.click();
  };

  const exportText = () => {
    if (!result) return;
    const lines = [
      "CÁLCULO DE VERBAS RESCISÓRIAS",
      "=" . repeat(40),
      `Data: ${format(new Date(), "dd/MM/yyyy")}`,
      form.getValues("employee") ? `Reclamante: ${form.getValues("employee")}` : "",
      form.getValues("employer") ? `Reclamada: ${form.getValues("employer")}` : "",
      "",
      "DISCRIMINAÇÃO DAS VERBAS",
      "-" . repeat(40),
      ...result.verbas.map(v => `${v.name}: ${formatBRL(v.value)} (${v.legalBasis})`),
      "",
      `VALOR TOTAL: ${formatBRL(result.total)}`,
      "",
      `RITO PROCESSUAL: ${result.procedureType === "sumarissimo" ? "Sumaríssimo" : "Ordinário"}`,
      `(${result.minimumWageMultiple.toFixed(1)} salários mínimos)`,
    ].filter(Boolean).join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `verbas-${Date.now()}.txt`;
    a.click();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" />
          Calculadora de Verbas Rescisórias
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">Preencha os dados do contrato para calcular</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Dados do Contrato
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="calculator-form">
            {/* Optional names */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="employee" className="text-xs">Reclamante (opcional)</Label>
                <Input id="employee" placeholder="Nome do empregado" {...form.register("employee")}
                  className="mt-1 h-9 text-sm" />
              </div>
              <div>
                <Label htmlFor="employer" className="text-xs">Reclamada (opcional)</Label>
                <Input id="employer" placeholder="Nome da empresa" {...form.register("employer")}
                  className="mt-1 h-9 text-sm" />
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="admissionDate" className="text-xs">Data de Admissão *</Label>
                <Input id="admissionDate" type="date" {...form.register("admissionDate")}
                  className="mt-1 h-9 text-sm" data-testid="input-admission-date" />
                {form.formState.errors.admissionDate && (
                  <p className="text-xs text-destructive mt-1">{form.formState.errors.admissionDate.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="terminationDate" className="text-xs">Data de Demissão *</Label>
                <Input id="terminationDate" type="date" {...form.register("terminationDate")}
                  className="mt-1 h-9 text-sm" data-testid="input-termination-date" />
                {form.formState.errors.terminationDate && (
                  <p className="text-xs text-destructive mt-1">{form.formState.errors.terminationDate.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="salary" className="text-xs">Salário Base Mensal *</Label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">R$</span>
                  <Input
                    id="salary"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0,00"
                    className="pl-9 h-9 text-sm"
                    data-testid="input-salary"
                    {...form.register("salary", { valueAsNumber: true })}
                  />
                </div>
                {form.formState.errors.salary && (
                  <p className="text-xs text-destructive mt-1">{form.formState.errors.salary.message}</p>
                )}
              </div>
              <div>
                <Label className="text-xs">Tipo de Rescisão *</Label>
                <Select
                  onValueChange={(v) => form.setValue("terminationType", v as TerminationType)}
                  defaultValue="sem_justa_causa"
                >
                  <SelectTrigger className="mt-1 h-9 text-sm" data-testid="select-termination-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TERMINATION_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k} className="text-sm">{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Extras toggle */}
            <button
              type="button"
              onClick={() => setShowExtras(v => !v)}
              className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors"
            >
              {showExtras ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              Verbas adicionais (férias, FGTS, extras)
            </button>

            <AnimatePresence>
              {showExtras && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3 overflow-hidden"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="lastVacationDate" className="text-xs">
                        Última saída de férias
                      </Label>
                      <Input id="lastVacationDate" type="date" {...form.register("lastVacationDate")}
                        className="mt-1 h-9 text-sm" />
                    </div>
                    <div>
                      <Label htmlFor="fgtsBalance" className="text-xs">Saldo de FGTS (R$)</Label>
                      <div className="relative mt-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">R$</span>
                        <Input
                          id="fgtsBalance"
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0,00"
                          className="pl-9 h-9 text-sm"
                          {...form.register("fgtsBalance", { valueAsNumber: true })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <Label htmlFor="overtime" className="text-xs">Horas extras/mês</Label>
                      <Input id="overtime" type="number" min="0" placeholder="0"
                        className="mt-1 h-9 text-sm"
                        {...form.register("overtime", { valueAsNumber: true })} />
                    </div>
                    <div>
                      <Label htmlFor="nightShift" className="text-xs">Adicional noturno (%)</Label>
                      <Input id="nightShift" type="number" min="0" max="100" placeholder="0"
                        className="mt-1 h-9 text-sm"
                        {...form.register("nightShift", { valueAsNumber: true })} />
                    </div>
                    <div>
                      <Label htmlFor="otherBenefits" className="text-xs">Outros adicionais (R$)</Label>
                      <div className="relative mt-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">R$</span>
                        <Input id="otherBenefits" type="number" step="0.01" min="0" placeholder="0,00"
                          className="pl-9 h-9 text-sm"
                          {...form.register("otherBenefits", { valueAsNumber: true })} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <Button type="submit" className="w-full" disabled={isCalculating} data-testid="button-calculate">
              {isCalculating ? (
                <span className="flex items-center gap-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Calculator className="w-4 h-4" />
                  </motion.div>
                  Calculando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Calculator className="w-4 h-4" />
                  Calcular Verbas Rescisórias
                </span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div
            ref={resultRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="space-y-4"
          >
            {/* Header Card */}
            <Card className="overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-primary to-purple-500" />
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-500/10 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    </div>
                    <div>
                      <h2 className="font-bold text-foreground">Cálculo Concluído</h2>
                      <p className="text-xs text-muted-foreground">
                        {result.workMonths} meses e {result.workDays % 30} dias de contrato
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground mb-0.5">Valor Total</div>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-xl font-bold text-foreground value-display"
                    >
                      {formatBRL(result.total)}
                    </motion.div>
                  </div>
                </div>

                {/* Rito Badge */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <div className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold",
                    result.procedureType === "sumarissimo"
                      ? "bg-green-500/10 text-green-600 dark:text-green-400"
                      : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  )}>
                    <Scale className="w-4 h-4" />
                    Rito {result.procedureType === "sumarissimo" ? "Sumaríssimo" : "Ordinário"}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {result.minimumWageMultiple.toFixed(1)} salários mínimos
                    {result.procedureType === "sumarissimo"
                      ? " (≤ 40 SM — Art. 852-A CLT)"
                      : " (> 40 SM — Rito Ordinário)"}
                  </span>
                </div>

                {/* FGTS / Seguro */}
                <div className="mt-3 flex flex-wrap gap-2">
                  {result.fgtsRelease && (
                    <Badge variant="outline" className="text-xs text-green-600 border-green-200">
                      ✓ Saque do FGTS liberado
                    </Badge>
                  )}
                  {result.unemploymentInsurance && result.unemploymentInsuranceParcels && (
                    <Badge variant="outline" className="text-xs text-blue-600 border-blue-200">
                      ✓ Seguro-desemprego: {result.unemploymentInsuranceParcels} parcelas
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Verbas Table */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Discriminação das Verbas</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {result.verbas.map((verba, i) => (
                    <motion.div
                      key={verba.name}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <button
                        onClick={() => toggleItem(verba.name)}
                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            verba.isControversy ? "bg-amber-500" : "bg-muted-foreground/40"
                          )} />
                          <div>
                            <p className="text-sm font-medium text-foreground">{verba.name}</p>
                            <p className="text-xs text-muted-foreground">{verba.legalBasis}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-foreground value-display">
                            {formatBRL(verba.value)}
                          </span>
                          {expandedItems.has(verba.name)
                            ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" />
                            : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
                        </div>
                      </button>
                      <AnimatePresence>
                        {expandedItems.has(verba.name) && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="px-4 pb-3 bg-muted/30"
                          >
                            <div className="flex items-start gap-2">
                              <Info className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                              <div>
                                <p className="text-xs text-muted-foreground">{verba.calculation}</p>
                                {verba.isControversy && (
                                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 font-medium">
                                    ⚠️ Parcela incontroversa — Art. 467 CLT
                                  </p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </div>

                {/* Total Row */}
                <div className="flex items-center justify-between px-4 py-3 bg-primary/5 border-t border-border">
                  <span className="font-bold text-foreground">TOTAL</span>
                  <span className="text-lg font-bold text-primary value-display">{formatBRL(result.total)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Legal Alerts */}
            {result.alerts.length > 0 && (
              <Card className="border-amber-200 dark:border-amber-800/40">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2 text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="w-4 h-4" />
                    Alertas Jurídicos
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {result.alerts.map((alert, i) => (
                      <p key={i} className="text-sm text-muted-foreground">{alert}</p>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Export Buttons */}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={exportText}>
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Exportar TXT
              </Button>
              <Button variant="outline" size="sm" onClick={exportJSON}>
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Exportar JSON
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
