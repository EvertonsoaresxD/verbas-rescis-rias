import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Copy, Check, ChevronDown, ChevronUp, BookOpen, Info,
  AlertCircle, Download, Printer, Zap, Scale, Shield, ArrowRight
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ─── Types ─────────────────────────────────────────────────────────────────

interface PecaField {
  label: string;
  placeholder: string;
  key: string;
  required?: boolean;
  type?: "text" | "date" | "number" | "textarea";
}

interface Peca {
  id: string;
  titulo: string;
  subtitulo: string;
  icon: React.ReactNode;
  cor: string;
  tag: string;
  tagColor: string;
  campos: PecaField[];
  template: (dados: Record<string, string>) => string;
  dicas: string[];
  atencao?: string[];
  baseLegal: string[];
}

// ─── Helper ────────────────────────────────────────────────────────────────

function fmt(d: Record<string, string>, key: string, fallback = `[${key.toUpperCase()}]`) {
  return d[key]?.trim() || fallback;
}

function dataHoje() {
  return new Date().toLocaleDateString("pt-BR");
}

function cidade(d: Record<string, string>) {
  return fmt(d, "cidade", "____");
}

// ─── Templates ────────────────────────────────────────────────────────────

const PECAS: Peca[] = [
  {
    id: "rt",
    titulo: "Reclamação Trabalhista",
    subtitulo: "Petição inicial para ingresso de ação na Justiça do Trabalho",
    icon: <FileText className="w-4 h-4 text-violet-500" />,
    cor: "border-l-violet-500",
    tag: "Petição Inicial",
    tagColor: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
    campos: [
      { label: "Nome do Reclamante", placeholder: "João da Silva", key: "reclamante", required: true },
      { label: "CPF do Reclamante", placeholder: "000.000.000-00", key: "cpf_rec", required: true },
      { label: "Endereço do Reclamante", placeholder: "Rua X, n° Y, Cidade/UF", key: "end_rec", required: true },
      { label: "Nome da Reclamada", placeholder: "Empresa XYZ Ltda.", key: "reclamada", required: true },
      { label: "CNPJ da Reclamada", placeholder: "00.000.000/0001-00", key: "cnpj", required: true },
      { label: "Endereço da Reclamada", placeholder: "Av. Principal, n° 100, Cidade/UF", key: "end_rec2" },
      { label: "Data de Admissão", placeholder: "01/01/2022", key: "admissao", required: true, type: "text" },
      { label: "Data de Rescisão", placeholder: "31/12/2024", key: "rescisao", required: true, type: "text" },
      { label: "Salário (R$)", placeholder: "3.000,00", key: "salario", required: true },
      { label: "Tipo de Rescisão", placeholder: "dispensa sem justa causa", key: "tipo_rescisao", required: true },
      { label: "Verbas devidas", placeholder: "saldo de salário, aviso prévio, férias + 1/3, 13° proporcional, multa 40% FGTS", key: "verbas" },
      { label: "Valor total dos pedidos (R$)", placeholder: "25.000,00", key: "valor_causa", required: true },
      { label: "Cidade", placeholder: "Porto Alegre", key: "cidade", required: true },
    ],
    template: (d) => `EXCELENTÍSSIMO(A) SENHOR(A) JUIZ(A) DO TRABALHO DA ___ VARA DO TRABALHO DE ${fmt(d, "cidade").toUpperCase()}

${fmt(d, "reclamante").toUpperCase()}, brasileiro(a), portador(a) do CPF n° ${fmt(d, "cpf_rec")}, residente e domiciliado(a) na ${fmt(d, "end_rec")}, por meio de seu(ua) advogado(a) (procuração em anexo), vem, respeitosamente, à presença de Vossa Excelência propor a presente

RECLAMAÇÃO TRABALHISTA

em face de ${fmt(d, "reclamada").toUpperCase()}, pessoa jurídica de direito privado, inscrita no CNPJ n° ${fmt(d, "cnpj")}, com sede na ${fmt(d, "end_rec2", "endereço a ser informado")}, pelos fatos e fundamentos a seguir expostos.

I – DOS FATOS

O(A) reclamante foi admitido(a) pela reclamada em ${fmt(d, "admissao")}, exercendo suas funções até ${fmt(d, "rescisao")}, quando ocorreu a ${fmt(d, "tipo_rescisao")}, com salário de R$ ${fmt(d, "salario")}.

A reclamada, todavia, não efetuou o pagamento integral das verbas rescisórias devidas, nem observou o prazo legal de 10 (dez) dias para quitação, nos termos do art. 477, §6°, da CLT, causando prejuízo ao(à) reclamante.

II – DO DIREITO

São devidas ao(à) reclamante as seguintes verbas:

${fmt(d, "verbas", "a) Saldo de salário (art. 462, CLT)\nb) Aviso prévio (art. 487, CLT)\nc) Férias vencidas e proporcionais + 1/3 (art. 129 e 147, CLT)\nd) 13° salário proporcional (Lei 4.090/62)\ne) Multa de 40% sobre o FGTS (art. 18, §1°, Lei 8.036/90)")}

Destaque-se que o(a) reclamante possui direito às parcelas incontroversas a serem pagas na primeira audiência, sob pena de acréscimo de 50% (cinquenta por cento) sobre os respectivos valores, nos termos do art. 467 da CLT.

Ademais, o não pagamento no prazo enseja a multa prevista no art. 477, §8°, da CLT, equivalente ao salário do(a) empregado(a).

III – DOS PEDIDOS

Ante o exposto, requer:

a) A condenação da reclamada ao pagamento das verbas rescisórias devidas: ${fmt(d, "verbas", "conforme itens II acima")};
b) O pagamento da multa do art. 467 da CLT (50%) sobre as parcelas incontroversas não pagas na 1ª audiência;
c) O pagamento da multa do art. 477, §8°, da CLT (1 salário) pelo atraso no pagamento;
d) Os juros de mora de 1% ao mês e correção monetária pelo IPCA-E (Tema 1191 STF);
e) Os honorários advocatícios de 15% sobre o valor da condenação (art. 791-A, CLT);
f) Os benefícios da justiça gratuita (art. 790, §3°, CLT), caso aplicável;
g) A produção de todos os meios de prova admitidos em direito.

Dá-se à causa o valor de R$ ${fmt(d, "valor_causa")}.

Termos em que, pede deferimento.

${cidade(d)}, ${dataHoje()}

_________________________
Advogado(a) — OAB/__ n°`,
    dicas: [
      "Indicar o valor de cada pedido individualmente — obrigatório pós-Reforma (art. 840 §1° CLT)",
      "Sempre pedir art. 467 (incontroversas + 50%) e art. 477 §8° (multa atraso = 1 salário)",
      "Pedir honorários advocatícios de 10% a 15% (art. 791-A CLT)",
      "IPCA-E é o índice de correção monetária (Tema 1191 STF) — incluir sempre",
      "Verificar o rito: valor até R$ 60.720 = sumaríssimo; acima = ordinário",
    ],
    atencao: [
      "Pedido sem valor pode gerar extinção (sumaríssimo) ou limitação da condenação",
      "Prazo prescricional: 2 anos da rescisão para propor a ação",
    ],
    baseLegal: ["Art. 840, CLT", "Art. 467, CLT", "Art. 477, CLT", "Art. 791-A, CLT", "Art. 840 §1°, CLT"],
  },
  {
    id: "excecao",
    titulo: "Exceção de Incompetência",
    subtitulo: "Petição apartada arguindo incompetência territorial — arts. 800 e 651 CLT",
    icon: <Scale className="w-4 h-4 text-amber-500" />,
    cor: "border-l-amber-500",
    tag: "Defesa Indireta",
    tagColor: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    campos: [
      { label: "Nome da Reclamada (excipiente)", placeholder: "Empresa XYZ Ltda.", key: "excipiente", required: true },
      { label: "CNPJ da Reclamada", placeholder: "00.000.000/0001-00", key: "cnpj" },
      { label: "Nome do Reclamante (exceto)", placeholder: "João da Silva", key: "exceto", required: true },
      { label: "N° do Processo", placeholder: "0000000-00.2026.5.04.0001", key: "processo", required: true },
      { label: "Vara do Trabalho atual", placeholder: "2ª Vara do Trabalho de Porto Alegre/RS", key: "vara_atual", required: true },
      { label: "Vara competente (onde houve prestação)", placeholder: "1ª Vara do Trabalho de Caxias do Sul/RS", key: "vara_comp", required: true },
      { label: "Local de prestação dos serviços", placeholder: "Caxias do Sul, Rio Grande do Sul", key: "local_servico", required: true },
      { label: "Argumento jurídico (opcional)", placeholder: "O contrato era executado exclusivamente em Caxias do Sul, conforme demonstra o contrato de trabalho em anexo.", key: "argumento" },
      { label: "Cidade", placeholder: "Porto Alegre", key: "cidade", required: true },
    ],
    template: (d) => `EXCELENTÍSSIMO(A) SENHOR(A) JUIZ(A) DO TRABALHO DA ___ VARA DO TRABALHO DE ${fmt(d, "cidade").toUpperCase()}

Autos n° ${fmt(d, "processo")}
Excipiente: ${fmt(d, "excipiente").toUpperCase()} — CNPJ: ${fmt(d, "cnpj", "________")}
Excepto: ${fmt(d, "exceto").toUpperCase()}

EXCEÇÃO DE INCOMPETÊNCIA RELATIVA (TERRITORIAL)
(Art. 800 da CLT — Lei 13.467/2017)

${fmt(d, "excipiente").toUpperCase()}, nos autos da Reclamação Trabalhista em epígrafe, vem, respeitosamente, nos termos do art. 800 da CLT (com a redação dada pela Lei 13.467/2017), dentro do prazo de 5 (cinco) dias do recebimento da notificação, arguir

EXCEÇÃO DE INCOMPETÊNCIA TERRITORIAL

pelos fatos e fundamentos a seguir expostos.

I – DA TEMPESTIVIDADE

A presente exceção é apresentada dentro do prazo de 5 (cinco) dias do recebimento da notificação, em petição apartada e antes da audiência designada, nos exatos termos do art. 800, caput, da CLT, com a redação conferida pela Lei 13.467/2017.

II – DOS FATOS

O(A) exceto(a) propôs a presente ação perante a ${fmt(d, "vara_atual")}, quando, em verdade, os serviços eram prestados exclusivamente em ${fmt(d, "local_servico")}.

${fmt(d, "argumento", "Conforme se verifica pelos documentos que instruem a presente exceção, o contrato de trabalho era executado no local indicado, sendo competente a Justiça do Trabalho daquela localidade.")}

III – DO DIREITO

Nos termos do art. 651, caput, da CLT, a competência territorial das Varas do Trabalho é determinada pelo local da prestação dos serviços, e não pelo domicílio do reclamante ou da reclamada.

Portanto, a Vara competente para processar e julgar a presente ação é a ${fmt(d, "vara_comp")}, onde efetivamente foram prestados os serviços objeto do litígio.

A presente matéria foi arguida dentro do prazo preclusivo fixado pelo C. TST em sede de Conflito de Competência (CC 10467-93.2019.5.13.0013 — SDI-2), devendo ser acolhida.

IV – DO PEDIDO

Ante o exposto, requer:

a) O recebimento e acolhimento da presente Exceção de Incompetência Territorial;
b) O declínio da competência para a ${fmt(d, "vara_comp")}, com a remessa dos autos;
c) A suspensão dos prazos processuais até o julgamento do incidente.

Termos em que, pede deferimento.

${cidade(d)}, ${dataHoje()}

_________________________
Advogado(a) da Excipiente — OAB/__ n°`,
    dicas: [
      "PRAZO FATAL: 5 dias do recebimento da notificação — prazo preclusivo (art. 800 CLT pós-Reforma)",
      "FORMA OBRIGATÓRIA: petição apartada — não na contestação, não na audiência",
      "MOMENTO: antes da audiência — após: competência prorrogada",
      "Juntar documentos que provem o local da prestação de serviços",
    ],
    atencao: [
      "Regra PRÉ-Reforma (antes de 11/11/2017): na audiência, antes da defesa — REVOGADA",
      "Regra PÓS-Reforma: 5 dias da notificação, petição apartada, ANTES da audiência",
      "Incompetência absoluta (matéria): arguível a qualquer tempo, de ofício pelo juiz",
    ],
    baseLegal: ["Art. 800, CLT (Lei 13.467/17)", "Art. 651, CLT", "CC 10467-93.2019.5.13.0013 TST"],
  },
  {
    id: "ro",
    titulo: "Recurso Ordinário",
    subtitulo: "Recurso contra sentença de 1° grau ao TRT — art. 895 CLT",
    icon: <ArrowRight className="w-4 h-4 text-blue-500" />,
    cor: "border-l-blue-500",
    tag: "Recurso",
    tagColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    campos: [
      { label: "Nome do Recorrente", placeholder: "Empresa XYZ Ltda. ou João da Silva", key: "recorrente", required: true },
      { label: "Nome do Recorrido", placeholder: "João da Silva ou Empresa XYZ Ltda.", key: "recorrido", required: true },
      { label: "N° do Processo", placeholder: "0000000-00.2026.5.04.0001", key: "processo", required: true },
      { label: "Vara do Trabalho de origem", placeholder: "2ª Vara do Trabalho de Porto Alegre/RS", key: "vara", required: true },
      { label: "TRT de destino", placeholder: "TRT da 4ª Região (RS)", key: "trt", required: true },
      { label: "Data de publicação da sentença", placeholder: "01/03/2026", key: "data_sentenca", required: true },
      { label: "Valor da condenação (R$)", placeholder: "25.000,00", key: "valor_cond" },
      { label: "Razões do recurso (pontos impugnados)", placeholder: "A sentença condenou indevidamente ao pagamento de horas extras sem prova suficiente; o controle de ponto juntado demonstra jornada regular...", key: "razoes", required: true, type: "textarea" },
      { label: "Pedido do recurso", placeholder: "reforma da sentença para excluir a condenação em horas extras e reduzir o valor total da condenação", key: "pedido_rec", required: true },
      { label: "Cidade", placeholder: "Porto Alegre", key: "cidade", required: true },
    ],
    template: (d) => `EXCELENTÍSSIMO(A) SENHOR(A) JUIZ(A) DO TRABALHO DA ___ VARA DO TRABALHO DE ${fmt(d, "cidade").toUpperCase()}

Autos n° ${fmt(d, "processo")}

RECURSO ORDINÁRIO
(Art. 895, I, da CLT)

${fmt(d, "recorrente").toUpperCase()}, por meio de seu(ua) advogado(a), vem interpor RECURSO ORDINÁRIO em face da sentença prolatada nos autos da ação trabalhista movida por/em face de ${fmt(d, "recorrido").toUpperCase()}, perante a ${fmt(d, "vara")}, publicada em ${fmt(d, "data_sentenca")}, cujo teor ora se impugna, pelos fundamentos a seguir expostos.

I – DA TEMPESTIVIDADE

O presente recurso é interposto dentro do prazo legal de 8 (oito) dias, contados da publicação da sentença em ${fmt(d, "data_sentenca")}, nos termos do art. 895, I, da CLT, sendo, portanto, tempestivo.

II – DO PREPARO (SE RECLAMADA)

O(A) recorrente recolhe, em anexo, o depósito recursal no valor de R$ ${fmt(d, "valor_cond", "______")} (conforme tabela TST vigente), nos termos do art. 899, §1°, da CLT, bem como as custas processuais, comprovadas documentalmente.

III – DAS RAZÕES DO RECURSO

${fmt(d, "razoes", "[Expor detalhadamente os pontos impugnados da sentença, com fundamentos fáticos e jurídicos]")}

IV – DO PEDIDO

Ante o exposto, requer o(a) recorrente:

a) O conhecimento e provimento do presente Recurso Ordinário;
b) A reforma da sentença recorrida no sentido de ${fmt(d, "pedido_rec")};
c) A redistribuição das custas e honorários advocatícios ao(à) recorrido(a).

Termos em que, pede deferimento.

${cidade(d)}, ${dataHoje()}

_________________________
Advogado(a) — OAB/__ n°

Dirigido ao: ${fmt(d, "trt")}`,
    dicas: [
      "Prazo: 8 dias da publicação da sentença (art. 895 CLT)",
      "Depósito recursal: obrigatório para o EMPREGADOR — condição de admissibilidade",
      "Estrutura: tempestividade → preparo → razões (fático-jurídicas) → pedido",
      "Impugnar cada ponto da sentença especificamente — recurso genérico pode ser inadmitido",
      "Efeito: sem efeito suspensivo automático — execução provisória é possível",
    ],
    atencao: [
      "Beneficiário da justiça gratuita: isento do depósito recursal e custas",
      "Prazo em dobro: Fazenda Pública e Ministério Público (Súmula 303 TST)",
      "Não esquecer de pedir a redistribuição de custas e honorários",
    ],
    baseLegal: ["Art. 895, CLT", "Art. 899, CLT", "Súmula 303, TST"],
  },
  {
    id: "idpj",
    titulo: "Requerimento de IDPJ",
    subtitulo: "Incidente de Desconsideração da Personalidade Jurídica — art. 855-A CLT",
    icon: <Scale className="w-4 h-4 text-purple-500" />,
    cor: "border-l-purple-500",
    tag: "Incidente",
    tagColor: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
    campos: [
      { label: "Nome do Requerente (credor)", placeholder: "João da Silva", key: "requerente", required: true },
      { label: "N° do Processo", placeholder: "0000000-00.2026.5.04.0001", key: "processo", required: true },
      { label: "Fase processual", placeholder: "execução / conhecimento", key: "fase", required: true },
      { label: "Nome da Empresa (devedora)", placeholder: "Empresa XYZ Ltda.", key: "empresa", required: true },
      { label: "Nome do Sócio a ser atingido", placeholder: "José da Silva (CPF: 000.000.000-00)", key: "socio", required: true },
      { label: "Fundamento (teoria menor ou maior)", placeholder: "teoria menor — mero inadimplemento da pessoa jurídica autoriza a desconsideração (art. 28 §5° CDC)", key: "teoria", required: true },
      { label: "Valor do crédito (R$)", placeholder: "25.000,00", key: "valor" },
      { label: "Cidade", placeholder: "Porto Alegre", key: "cidade", required: true },
    ],
    template: (d) => `EXCELENTÍSSIMO(A) SENHOR(A) JUIZ(A) DO TRABALHO

Autos n° ${fmt(d, "processo")}

REQUERIMENTO DE INSTAURAÇÃO DO INCIDENTE DE DESCONSIDERAÇÃO DA PERSONALIDADE JURÍDICA
(Art. 855-A da CLT c/c Arts. 133-137 do CPC)

${fmt(d, "requerente").toUpperCase()}, nos autos da ação trabalhista em epígrafe, em fase de ${fmt(d, "fase")}, por meio de seu(ua) advogado(a), vem requerer, com fundamento no art. 855-A da CLT (inserido pela Lei 13.467/2017) c/c arts. 133 a 137 do CPC, a instauração do

INCIDENTE DE DESCONSIDERAÇÃO DA PERSONALIDADE JURÍDICA

em face de ${fmt(d, "socio")}, pelos fatos e fundamentos a seguir.

I – DO CABIMENTO

O art. 855-A da CLT prevê expressamente a aplicação do incidente de desconsideração no processo do trabalho. O presente requerimento é feito pela parte, uma vez que a desconsideração da personalidade jurídica NUNCA pode ocorrer de ofício (art. 855-A, CLT).

II – DOS FATOS E FUNDAMENTOS

A empresa ${fmt(d, "empresa")} possui crédito de R$ ${fmt(d, "valor", "____")} em favor do(a) requerente, já reconhecido(a) em sentença/acordo judicial, mas não satisfeito em razão de insolvência/dissolução irregular da pessoa jurídica.

Aplicável ao caso a ${fmt(d, "teoria", "teoria menor da desconsideração (art. 28, §5°, CDC), segundo a qual o mero inadimplemento da pessoa jurídica autoriza a extensão da responsabilidade aos sócios")}.

III – DO PEDIDO

Ante o exposto, requer:

a) A instauração do incidente de desconsideração da personalidade jurídica;
b) A citação de ${fmt(d, "socio")} para apresentar defesa no prazo de 15 (quinze) dias (art. 135, CPC);
c) Ao final, o acolhimento do incidente e a extensão da responsabilidade pelo crédito trabalhista ao(à) requerido(a);
d) A penhora de bens do(a) sócio(a) na medida do crédito de R$ ${fmt(d, "valor", "____")}.

Nota: O recurso cabível da decisão que instaurar ou rejeitar o IDPJ, na fase de ${fmt(d, "fase")}, é o ${fmt(d, "fase") === "execução" ? "Agravo de Petição (art. 855-A §1°, I, CLT)" : "Agravo de Instrumento (art. 855-A §1°, II, CLT)"}.

Termos em que, pede deferimento.

${cidade(d)}, ${dataHoje()}

_________________________
Advogado(a) — OAB/__ n°`,
    dicas: [
      "IDPJ NUNCA de ofício — sempre requerer pela parte (art. 855-A CLT)",
      "Teoria menor (art. 28 §5° CDC): mero inadimplemento basta — mais usada na JT",
      "Teoria maior (art. 50 CC): exige abuso de personalidade + desvio/confusão patrimonial",
      "Recurso na execução: Agravo de Petição | no conhecimento: Agravo de Instrumento",
      "Prazo de defesa do sócio: 15 dias (art. 135 CPC subsidiário)",
    ],
    atencao: [
      "Tema 26 TST: em julgamento — divergência 6ª turma (teoria menor) × 8ª turma (teoria maior)",
      "Ex-sócio: responsabilidade proporcional ao período e participação no capital (art. 10-A CLT)",
      "O incidente suspende o processo pelo prazo de 15 dias para defesa (art. 855-A §2° CLT)",
    ],
    baseLegal: ["Art. 855-A, CLT (Lei 13.467/17)", "Art. 133-137, CPC", "Art. 10-A, CLT", "Art. 28 §5°, CDC"],
  },
  {
    id: "embargos_exec",
    titulo: "Embargos à Execução",
    subtitulo: "Defesa na fase de execução — art. 884 CLT (5 dias após garantia)",
    icon: <Shield className="w-4 h-4 text-cyan-500" />,
    cor: "border-l-cyan-500",
    tag: "Execução",
    tagColor: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300",
    campos: [
      { label: "Nome do Embargante (executado)", placeholder: "Empresa XYZ Ltda.", key: "embargante", required: true },
      { label: "Nome do Embargado (exequente)", placeholder: "João da Silva", key: "embargado", required: true },
      { label: "N° do Processo", placeholder: "0000000-00.2026.5.04.0001", key: "processo", required: true },
      { label: "Data da garantia do juízo (penhora)", placeholder: "01/03/2026", key: "data_garantia", required: true },
      { label: "Forma da garantia", placeholder: "depósito judicial / penhora de imóvel / seguro-garantia", key: "garantia", required: true },
      { label: "Valor executado (R$)", placeholder: "25.000,00", key: "valor_exec" },
      { label: "Matéria de defesa", placeholder: "pagamento parcial/total das verbas; excesso de execução; prescrição intercorrente; nulidade do título", key: "materia", required: true, type: "textarea" },
      { label: "Cidade", placeholder: "Porto Alegre", key: "cidade", required: true },
    ],
    template: (d) => `EXCELENTÍSSIMO(A) SENHOR(A) JUIZ(A) DO TRABALHO

Autos n° ${fmt(d, "processo")}

EMBARGOS À EXECUÇÃO
(Art. 884 da CLT)

${fmt(d, "embargante").toUpperCase()}, na qualidade de executado(a) nos autos da ação trabalhista em epígrafe, por meio de seu(ua) advogado(a), vem, dentro do prazo de 5 (cinco) dias do ato de constrição/garantia do juízo (${fmt(d, "garantia")}) ocorrida em ${fmt(d, "data_garantia")}, nos termos do art. 884 da CLT, opor os presentes

EMBARGOS À EXECUÇÃO

em face de ${fmt(d, "embargado").toUpperCase()}, pelos fatos e fundamentos a seguir.

I – DA TEMPESTIVIDADE E DA GARANTIA DO JUÍZO

Os presentes embargos são opostos dentro do prazo legal de 5 (cinco) dias, contados da data em que o juízo foi garantido mediante ${fmt(d, "garantia")}, em ${fmt(d, "data_garantia")}, nos termos do art. 884 da CLT.

II – DO OBJETO DA EXECUÇÃO

A execução em curso exige o pagamento de R$ ${fmt(d, "valor_exec", "____")}, valor que o(a) embargante impugna nos seguintes termos:

${fmt(d, "materia", "[Expor detalhadamente a matéria de defesa: pagamento, quitação, prescrição, nulidade do título ou excesso de execução]")}

III – DO DIREITO

Nos termos do art. 884 da CLT, são matérias admissíveis nos embargos à execução:
• Cumprimento da decisão ou do acordo;
• Quitação da dívida;
• Prescrição da dívida (inclusive intercorrente — art. 11-A CLT);
• Nulidade da execução ou do título executivo;
• Excesso de execução.

Ressalta-se que NÃO é admitida nos embargos a rediscussão do mérito da sentença transitada em julgado, sob pena de ofensa à coisa julgada.

IV – DO PEDIDO

Ante o exposto, requer:

a) O recebimento dos presentes Embargos à Execução;
b) A suspensão da execução durante o trâmite dos embargos;
c) Ao final, o acolhimento das matérias arguidas e a extinção/redução da execução;
d) Em caso de rejeição, o recebimento de Agravo de Petição ao C. TRT (art. 897, 'a', CLT).

Termos em que, pede deferimento.

${cidade(d)}, ${dataHoje()}

_________________________
Advogado(a) da Embargante — OAB/__ n°`,
    dicas: [
      "PRAZO: 5 dias do ato de penhora/garantia do juízo — improrrogável",
      "CONDIÇÃO: necessário garantir o juízo ANTES de embargar",
      "Matérias admitidas: cumprimento, quitação, prescrição, nulidade, excesso",
      "Recurso dos embargos: Agravo de Petição (AP) ao TRT — prazo 8 dias",
      "Prescrição intercorrente: 2 anos de inércia do exequente (art. 11-A CLT)",
    ],
    atencao: [
      "Embargos de terceiro ≠ embargos à execução: terceiro = quem sofreu penhora sem ser parte",
      "Não se rediscute mérito nos embargos — coisa julgada é intangível",
      "Sem garantia do juízo: embargos inadmissíveis (salvo impenhorabilidade total de bens)",
    ],
    baseLegal: ["Art. 884, CLT", "Art. 11-A, CLT", "Art. 897, 'a', CLT"],
  },
];

// ─── Peca Form ─────────────────────────────────────────────────────────────

function PecaForm({ peca }: { peca: Peca }) {
  const [dados, setDados] = useState<Record<string, string>>({});
  const [gerado, setGerado] = useState(false);
  const [texto, setTexto] = useState("");
  const [copied, setCopied] = useState(false);

  const handleChange = (key: string, value: string) => {
    setDados(prev => ({ ...prev, [key]: value }));
  };

  const gerar = () => {
    const t = peca.template(dados);
    setTexto(t);
    setGerado(true);
  };

  const copiar = () => {
    navigator.clipboard.writeText(texto).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const baixar = () => {
    const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${peca.id}-${Date.now()}.txt`;
    a.click();
  };

  const limpar = () => {
    setDados({});
    setGerado(false);
    setTexto("");
  };

  return (
    <div className="p-4 space-y-4 border-t border-border bg-muted/5">
      {/* Campos */}
      {!gerado && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">Preencha os campos para gerar a minuta:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {peca.campos.map(campo => (
              <div key={campo.key} className={campo.type === "textarea" ? "sm:col-span-2" : ""}>
                <label className="text-xs font-medium text-foreground mb-1 block">
                  {campo.label}{campo.required && <span className="text-red-500 ml-0.5">*</span>}
                </label>
                {campo.type === "textarea" ? (
                  <textarea
                    rows={3}
                    placeholder={campo.placeholder}
                    value={dados[campo.key] || ""}
                    onChange={e => handleChange(campo.key, e.target.value)}
                    className="w-full text-xs rounded-md border border-input bg-background px-3 py-2 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                  />
                ) : (
                  <Input
                    placeholder={campo.placeholder}
                    value={dados[campo.key] || ""}
                    onChange={e => handleChange(campo.key, e.target.value)}
                    className="text-xs"
                    type={campo.type || "text"}
                  />
                )}
              </div>
            ))}
          </div>
          <Button onClick={gerar} className="w-full sm:w-auto" size="sm">
            <Zap className="w-3.5 h-3.5 mr-1.5" />
            Gerar Minuta
          </Button>
        </div>
      )}

      {/* Resultado */}
      {gerado && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Minuta gerada!
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={copiar} className="text-xs">
                {copied ? <><Check className="w-3.5 h-3.5 mr-1" />Copiado!</> : <><Copy className="w-3.5 h-3.5 mr-1" />Copiar</>}
              </Button>
              <Button size="sm" variant="outline" onClick={baixar} className="text-xs">
                <Download className="w-3.5 h-3.5 mr-1" />Baixar
              </Button>
              <Button size="sm" variant="ghost" onClick={limpar} className="text-xs">
                Limpar
              </Button>
            </div>
          </div>
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <pre className="text-xs font-mono text-foreground whitespace-pre-wrap leading-relaxed max-h-[500px] overflow-y-auto">
              {texto}
            </pre>
          </div>
          <p className="text-xs text-amber-600 dark:text-amber-400 flex items-start gap-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            Minuta gerada para fins didáticos. Revise, adapte às especificidades do caso e assine como advogado habilitado.
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Peca Card ─────────────────────────────────────────────────────────────

function PecaCard({ peca, index }: { peca: Peca; index: number }) {
  const [open, setOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
    >
      <Card className={cn("overflow-hidden border-l-4", peca.cor)}>
        {/* Header */}
        <button
          onClick={() => setOpen(o => !o)}
          className="w-full p-4 flex items-center justify-between gap-3 hover:bg-muted/20 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="shrink-0 w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
              {peca.icon}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", peca.tagColor)}>{peca.tag}</span>
              </div>
              <p className="font-semibold text-sm text-foreground mt-0.5">{peca.titulo}</p>
              <p className="text-xs text-muted-foreground">{peca.subtitulo}</p>
            </div>
          </div>
          {open ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />}
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              {/* Info */}
              <div className="px-4 pb-4 border-t border-border space-y-4 pt-4 bg-muted/5">
                {/* Base Legal */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wide text-foreground mb-2 flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> Base Legal
                  </h4>
                  <div className="flex gap-2 flex-wrap">
                    {peca.baseLegal.map((b, i) => (
                      <span key={i} className="text-xs bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                        {b}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Dicas */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wide text-foreground mb-2 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-amber-500" /> Dicas
                  </h4>
                  <ul className="space-y-1">
                    {peca.dicas.map((d, i) => (
                      <li key={i} className="text-xs text-foreground flex gap-2 items-start">
                        <span className="text-emerald-500 shrink-0 mt-0.5">✔</span>{d}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Atenção */}
                {peca.atencao && peca.atencao.length > 0 && (
                  <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 border border-amber-200 dark:border-amber-800">
                    <h4 className="text-xs font-bold text-amber-700 dark:text-amber-300 mb-2 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Atenção
                    </h4>
                    <ul className="space-y-1">
                      {peca.atencao.map((a, i) => (
                        <li key={i} className="text-xs text-amber-800 dark:text-amber-200">⚠️ {a}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Toggle form */}
                <Button
                  onClick={() => setShowForm(s => !s)}
                  variant={showForm ? "secondary" : "default"}
                  size="sm"
                  className="w-full"
                >
                  {showForm ? "Ocultar formulário" : <><FileText className="w-3.5 h-3.5 mr-1.5" />Gerar minuta desta peça</>}
                </Button>
              </div>

              {/* Form */}
              {showForm && <PecaForm peca={peca} />}
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────

export default function PecasPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          Modelos de Peças
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Minutas de peças processuais trabalhistas com gerador interativo
        </p>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-200 flex gap-2">
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-blue-600" />
        <span>Preencha os campos de cada peça para gerar uma minuta personalizada. As minutas são apenas modelos didáticos — revise, adapte e assine como advogado(a) habilitado(a).</span>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {PECAS.map((peca, i) => (
          <PecaCard key={peca.id} peca={peca} index={i} />
        ))}
      </div>
    </div>
  );
}
