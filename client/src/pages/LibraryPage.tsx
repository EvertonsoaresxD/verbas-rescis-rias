import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, ChevronDown, ChevronUp, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Article {
  id: string;
  article: string;
  title: string;
  summary: string;
  content: string;
  tag: string;
  tagColor: string;
}

const ARTICLES: Article[] = [
  {
    id: "art462",
    article: "Art. 462",
    title: "Saldo de Salário",
    summary: "O empregador não pode efetuar deduções dos salários além das previstas em lei.",
    content: `O Art. 462 da CLT proíbe que o empregador efetue qualquer desconto nos salários do empregado, salvo quando este resultar de adiantamentos, dispositivos de lei ou contrato coletivo.\n\nNa prática rescisória: O saldo de salário é calculado proporcionalmente aos dias trabalhados no mês da rescisão. Por exemplo, se o empregado foi demitido no dia 20, recebe 20/30 do salário mensal.\n\nFórmula: Salário ÷ 30 × dias trabalhados`,
    tag: "Salário",
    tagColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  },
  {
    id: "art467",
    article: "Art. 467",
    title: "Parcelas Incontroversas",
    summary: "Em caso de rescisão do contrato de trabalho, o empregador deve pagar as parcelas incontroversas até a data da audiência.",
    content: `O Art. 467 CLT é um dos mais importantes para o processo do trabalho. Ele obriga que na primeira audiência (audiência de conciliação/instrução), o empregador pague imediatamente as parcelas que não estão sendo discutidas.\n\nSe não pagar: O empregador é condenado a pagar 50% a mais sobre essas parcelas como penalidade.\n\nParcelas tipicamente incontroversas:\n• Saldo de salário\n• Férias vencidas + 1/3\n• 13º salário proporcional\n• Aviso prévio (quando não há discussão sobre proporcionalidade)\n\nEsta é a base estratégica mais importante para petições iniciais em reclamações trabalhistas.`,
    tag: "Processo",
    tagColor: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  },
  {
    id: "art477",
    article: "Art. 477",
    title: "Prazo para Pagamento das Verbas",
    summary: "Prazo legal para pagamento das verbas rescisórias: até o 1º dia útil (aviso trabalhado) ou 10º dia corrido (aviso indenizado) após o término do contrato.",
    content: `O Art. 477 §6° da CLT (redação dada pela Lei 13.467/2017) estabelece que o pagamento das parcelas constantes do instrumento de rescisão deverá ser efetuado nos seguintes prazos:\n\n• Aviso prévio TRABALHADO (cumprido): no 1° dia útil após o término do contrato de trabalho (art. 477, §6°, I, CLT)\n• Aviso prévio INDENIZADO (dispensado): até o 10° dia corrido contado da data da notificação da dispensa (art. 477, §6°, II, CLT)\n\nAtenção — distinção importante:\nO prazo de 10 dias conta da DATA DA NOTIFICAÇÃO (comunicação da dispensa), e não do último dia trabalhado nem da projeção do aviso. Já o prazo do aviso trabalhado conta do TÉRMINO EFETIVO do contrato (último dia do aviso).\n\nMulta por atraso (art. 477, §8°): O empregador que não observar esses prazos fica sujeito à multa a favor do empregado equivalente a 1 salário, SALVO quando o empregado der causa à mora (ex.: não comparecer para receber, recusar-se a assinar).\n\nReforma Trabalhista (Lei 13.467/2017):\n• Eliminou a exigência de homologação perante o sindicato ou MTE\n• Qualquer rescisão, independentemente do tempo de serviço, pode ser feita sem assistência sindical\n• O TRCT continua obrigatório como instrumento de quitação das parcelas nele discriminadas (Súmula 330 TST)`,
    tag: "Rescisão",
    tagColor: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  },
  {
    id: "art487",
    article: "Art. 487",
    title: "Aviso Prévio",
    summary: "Regras sobre o aviso prévio: prazo, indenização e proporcionalidade.",
    content: `O Art. 487 CLT regulamenta o aviso prévio:\n\n§1º: O aviso prévio deve ter duração mínima de 30 dias.\n\n§2º: A falta de aviso prévio pelo empregador obriga ao pagamento respectivo (aviso prévio indenizado).\n\n§3º: Na falta de aviso prévio por parte do empregado, o empregador poderá descontar os salários correspondentes ao prazo do aviso.\n\nAviso proporcional (Lei 12.506/2011): Acrescenta-se 3 dias por ano de serviço prestado, até o máximo de 60 dias, perfazendo até 90 dias de aviso prévio total.\n\nFórmula: 30 + (anos completos × 3) = dias de aviso, limitado a 90 dias`,
    tag: "Aviso",
    tagColor: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  },
  {
    id: "art482",
    article: "Art. 482",
    title: "Justa Causa do Empregado",
    summary: "Hipóteses que constituem falta grave e autorizam a dispensa por justa causa.",
    content: `O Art. 482 CLT lista taxativamente as causas que constituem justa causa para rescisão do contrato de trabalho pelo empregador:\n\na) ato de improbidade\nb) incontinência de conduta ou mau procedimento\nc) negociação habitual por conta própria ou alheia\nd) condenação criminal do empregado\ne) desídia no desempenho das respectivas funções\nf) embriaguez habitual ou em serviço\ng) violação de segredo da empresa\nh) ato de indisciplina ou de insubordinação\ni) abandono de emprego\nj) ato lesivo da honra ou da boa fama\nk) ofensas físicas praticadas no serviço\nl) prática constante de jogos de azar\n\nConsequências: Na justa causa, o empregado perde aviso prévio, 13º proporcional, férias proporcionais e multa de 40% do FGTS.`,
    tag: "Justa Causa",
    tagColor: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  },
  {
    id: "art483",
    article: "Art. 483",
    title: "Rescisão Indireta",
    summary: "Hipóteses em que o empregado pode considerar rescindido o contrato por falta grave do empregador.",
    content: `O Art. 483 CLT lista as hipóteses de rescisão indireta — quando o empregado "demite o empregador" por falta grave deste:\n\na) forem exigidos serviços superiores às suas forças\nb) for tratado com rigor excessivo\nc) correr perigo manifesto de mal considerável\nd) não cumprir o empregador as obrigações do contrato\ne) praticar o empregador ou seus prepostos ato lesivo da honra e boa fama\nf) ofensas físicas\ng) redução do trabalho, sendo este por peça ou tarefa\n\nNa prática: O assédio moral sistemático enquadra-se no inciso "b" ou "d". Após documentar os fatos, o empregado pode pedir a rescisão indireta judicialmente.\n\nDireitos: Os mesmos da dispensa sem justa causa — inclui multa de 40% do FGTS e seguro-desemprego.`,
    tag: "Rescisão",
    tagColor: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  },
  {
    id: "art484a",
    article: "Art. 484-A",
    title: "Acordo Rescisório (Lei 13.467/2017)",
    summary: "Modalidade de rescisão por mútuo acordo introduzida pela Reforma Trabalhista.",
    content: `O Art. 484-A CLT, inserido pela Lei 13.467/2017 (Reforma Trabalhista), criou a rescisão por mútuo acordo:\n\nCondições especiais:\n• Multa de 20% sobre o FGTS (e não 40%)\n• Aviso prévio de 50% (indenizado ou trabalhado)\n• 80% do saldo do FGTS pode ser sacado\n• NÃO há direito ao seguro-desemprego\n\nQuando usar: Quando empregado e empregador chegam a um acordo amigável, permitindo que o empregado receba verbas rescisórias parciais, saque 80% do FGTS, mas abra mão do seguro-desemprego.\n\nAtenção: O acordo rescisório é diferente da homologação. Deve ser formalizado por escrito, podendo contar com assistência sindical ou do Ministério do Trabalho.`,
    tag: "Reforma",
    tagColor: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  },
  {
    id: "art840",
    article: "Art. 840, §1º",
    title: "Petição com Pedido Certo",
    summary: "Exigência de pedido certo e determinado na petição inicial trabalhista.",
    content: `O Art. 840, §1º CLT, com a redação dada pela Lei 13.467/2017, estabelece:\n\n"O valor da causa será indicado na petição inicial e deverá ser atribuído às verbas que se pretende obter do reclamado."\n\nNa prática: A petição inicial deve discriminar cada pedido com seu respectivo valor. Não é mais possível indicar valores genéricos ou apenas a soma final.\n\nRelação com o rito: A exigência de valores individualizados permite que o juiz determine, de plano, se o processo tramitará pelo rito sumaríssimo (até 40 SM) ou ordinário.\n\nEstrategia: Calcule todas as verbas corretamente antes de distribuir a ação para indicar valores corretos e evitar surpresas no rito processual.`,
    tag: "Processo",
    tagColor: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  },
  {
    id: "art852a",
    article: "Art. 852-A",
    title: "Rito Sumaríssimo",
    summary: "Procedimento simplificado para causas de até 40 salários mínimos.",
    content: `O Art. 852-A CLT regulamenta o rito sumaríssimo:\n\nCabimento: Dissídios individuais cujo valor não exceda 40 salários mínimos.\n\nCaracterísticas:\n• Audiência una (tentativa de conciliação + instrução + julgamento em uma só sessão)\n• Prazo de 15 dias para designação da audiência\n• Sentença na própria audiência (se possível)\n• Não se admite citação por edital\n• Testemunhas: até 2 por parte\n\nVantagem: Processo mais célere e simplificado.\n\nDesvantagem: A prova é concentrada — não há dilação probatória extensa.\n\nCálculo do limite: 40 × R$ 1.518 (SM 2026) = R$ 60.720,00. Causas acima desse valor tramitam pelo rito ordinário.`,
    tag: "Rito",
    tagColor: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
  },
  {
    id: "art73",
    article: "Art. 73",
    title: "Adicional Noturno",
    summary: "Acréscimo de 20% sobre a hora noturna (22h às 05h).",
    content: `O Art. 73 CLT regulamenta o adicional noturno:\n\nPercentual: 20% sobre a hora normal diurna.\n\nHorário noturno: Das 22h às 05h.\n\nHora noturna reduzida: 52min30seg (hora noturna computa como 1 hora para fins de controle de jornada).\n\nIntegração: O adicional noturno habitual integra o salário para todos os fins (férias, 13º, FGTS, etc.) — Súmula 60 TST.\n\nProibição: O empregado não pode ser transferido para o turno diurno sem consentimento, salvo casos específicos — Art. 73, §4º CLT.\n\nDomésticos: A LC 150/2015 garante o adicional noturno ao empregado doméstico, das 22h às 05h.`,
    tag: "Adicional",
    tagColor: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  },
];

export default function LibraryPage() {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const filtered = ARTICLES.filter(
    a =>
      search === "" ||
      a.article.toLowerCase().includes(search.toLowerCase()) ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.summary.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (id: string) => {
    const next = new Set(expanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpanded(next);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-500" />
          Biblioteca Jurídica
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Artigos da CLT explicados de forma clara e prática
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar artigo ou tema..."
          className="pl-9"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Articles */}
      <div className="space-y-3">
        {filtered.map((article, i) => (
          <motion.div
            key={article.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
          >
            <Card className="overflow-hidden">
              <button
                onClick={() => toggle(article.id)}
                className="w-full p-4 flex items-start justify-between gap-4 hover:bg-muted/30 transition-colors text-left"
              >
                <div className="flex items-start gap-3">
                  <div className="shrink-0 w-16 text-center">
                    <div className="text-xs font-bold text-primary">{article.article}</div>
                    <div className={cn("text-xs px-1.5 py-0.5 rounded-full mt-1 font-medium", article.tagColor)}>
                      {article.tag}
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">{article.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{article.summary}</p>
                  </div>
                </div>
                {expanded.has(article.id)
                  ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />}
              </button>

              <AnimatePresence>
                {expanded.has(article.id) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 border-t border-border bg-muted/20">
                      <div className="pt-3 text-sm text-foreground whitespace-pre-line leading-relaxed">
                        {article.content}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Nenhum artigo encontrado para "{search}"</p>
          </div>
        )}
      </div>
    </div>
  );
}
