import { destinoSeguro } from "./destino";

/** Rotas abertas sem sessão. Comparação exata, nunca por prefixo. */
export const ROTAS_PUBLICAS: ReadonlySet<string> = new Set([
  "/auth/login",
  "/auth/forgot-password",
  "/auth/confirm",
  "/auth/update-password",
  "/auth/error",
]);

export type Decisao =
  | { tipo: "passar" }
  | { tipo: "redirecionar"; para: string }
  | { tipo: "recusar"; ausentes: string[] };

export type PedidoDeAcesso = {
  pathname: string;
  search: string;
  temSessao: boolean;
  envAusentes: string[];
};

/**
 * Decide o que o proxy faz com a requisição. Falha fechada: sem as variáveis
 * do Supabase recusa tudo, inclusive as rotas públicas.
 */
export function decidirAcesso({
  pathname,
  search,
  temSessao,
  envAusentes,
}: PedidoDeAcesso): Decisao {
  if (envAusentes.length > 0) return { tipo: "recusar", ausentes: envAusentes };
  if (temSessao || ROTAS_PUBLICAS.has(pathname)) return { tipo: "passar" };

  const next = destinoSeguro(pathname + search);
  return {
    tipo: "redirecionar",
    para: `/auth/login?next=${encodeURIComponent(next)}`,
  };
}
