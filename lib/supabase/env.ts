/**
 * Lista as variáveis do Supabase que faltam. O acesso é literal para que o
 * Next leia o mesmo valor que `client.ts` e `server.ts` usam.
 */
export function variaveisSupabaseAusentes(): string[] {
  const valores = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
  return Object.entries(valores)
    .filter(([, valor]) => !valor?.trim())
    .map(([nome]) => nome);
}
