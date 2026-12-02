// Leitura dos parâmetros da URL para as rotas da API simulada.
import { SITUACOES, type FiltroNotas } from "./consulta";
import type { Situacao } from "./dados";

const DATA = /^\d{4}-\d{2}-\d{2}$/;

export function lerFiltro(params: URLSearchParams): FiltroNotas | { erro: string } {
  const cnpj = params.getAll("cnpj").flatMap((c) => c.split(",")).map((c) => c.replace(/\D/g, "")).filter(Boolean);
  const de = params.get("de") ?? undefined;
  const ate = params.get("ate") ?? undefined;
  if ((de && !DATA.test(de)) || (ate && !DATA.test(ate))) return { erro: "de e ate usam o formato AAAA-MM-DD" };
  const situacao = params.get("situacao") ?? undefined;
  if (situacao && !SITUACOES.includes(situacao as Situacao)) return { erro: `situacao deve ser uma de: ${SITUACOES.join(", ")}` };
  const numero = params.get("numero");
  if (numero && !/^\d+$/.test(numero)) return { erro: "numero deve ser inteiro" };
  return {
    cnpj,
    de,
    ate,
    situacao: situacao as Situacao | undefined,
    numero: numero ? Number(numero) : undefined,
    chave: params.get("chave")?.replace(/\D/g, "") || undefined,
    destinatario: params.get("destinatario") ?? undefined,
    pagina: Number(params.get("pagina") ?? 1) || 1,
    porPagina: Number(params.get("porPagina") ?? 50) || 50,
  };
}

export function erro400(mensagem: string) {
  return Response.json({ erro: mensagem }, { status: 400 });
}
