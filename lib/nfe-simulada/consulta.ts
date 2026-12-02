// Consultas da API simulada. A API real do Grupo Skill substitui este módulo:
// o contrato provisório está em docs/contexto/api-nfe-simulada.md.
import { EMPRESAS, NOTAS, type Nfe, type Situacao } from "./dados";

export const SITUACOES: Situacao[] = [
  "autorizada",
  "rejeitada",
  "cancelada",
  "denegada",
  "em_processamento",
];

export interface FiltroNotas {
  cnpj?: string[];
  de?: string;
  ate?: string;
  situacao?: Situacao;
  numero?: number;
  chave?: string;
  destinatario?: string;
  pagina?: number;
  porPagina?: number;
}

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function noPeriodo(nota: Nfe, de?: string, ate?: string): boolean {
  const dia = nota.dataEmissao.slice(0, 10);
  return (!de || dia >= de) && (!ate || dia <= ate);
}

export function listarEmpresas() {
  return EMPRESAS;
}

export function filtrarNotas(f: FiltroNotas): Nfe[] {
  return NOTAS.filter(
    (n) =>
      (!f.cnpj?.length || f.cnpj.includes(n.cnpjEmitente)) &&
      noPeriodo(n, f.de, f.ate) &&
      (!f.situacao || n.situacao === f.situacao) &&
      (f.numero === undefined || n.numero === f.numero) &&
      (!f.chave || n.chave === f.chave) &&
      (!f.destinatario ||
        n.destinatario.documento === f.destinatario.replace(/\D/g, "") ||
        normalizar(n.destinatario.nome).includes(normalizar(f.destinatario))),
  ).sort((a, b) => b.dataEmissao.localeCompare(a.dataEmissao));
}

function semEventos(nota: Nfe): Omit<Nfe, "eventos"> {
  const resumo: Partial<Nfe> = { ...nota };
  delete resumo.eventos;
  return resumo as Omit<Nfe, "eventos">;
}

export function listarNotas(f: FiltroNotas) {
  const todas = filtrarNotas(f);
  const porPagina = Math.min(Math.max(f.porPagina ?? 50, 1), 200);
  const pagina = Math.max(f.pagina ?? 1, 1);
  return {
    total: todas.length,
    pagina,
    porPagina,
    itens: todas
      .slice((pagina - 1) * porPagina, pagina * porPagina)
      .map(semEventos),
  };
}

export function resumoPorSituacao(f: Pick<FiltroNotas, "cnpj" | "de" | "ate">) {
  const notas = filtrarNotas(f);
  const porSituacao = Object.fromEntries(SITUACOES.map((s) => [s, 0])) as Record<Situacao, number>;
  for (const n of notas) porSituacao[n.situacao]++;
  return { total: notas.length, porSituacao };
}

export function buscarNota(chave: string): Nfe | undefined {
  return NOTAS.find((n) => n.chave === chave);
}
