const CONTROLE_OU_BARRA_INVERTIDA = /[\u0000-\u001f\\]/;

/**
 * Único validador do destino `next` (proxy, login e `/auth/confirm`).
 * Aceita só caminho interno: começa com `/`, sem `//`, sem `\` e sem
 * caractere de controle, porque o navegador remove tab e quebra de linha
 * e transformaria `/\t/x` em `//x`. Qualquer outro valor vira `/`.
 */
export function destinoSeguro(next: string | null): string {
  if (!next || CONTROLE_OU_BARRA_INVERTIDA.test(next)) return "/";
  if (!next.startsWith("/") || next.startsWith("//")) return "/";
  return next;
}
