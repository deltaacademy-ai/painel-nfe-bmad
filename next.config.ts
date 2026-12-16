import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { variaveisSupabaseAusentes } from "./lib/supabase/env";

const nextConfig: NextConfig = {
  cacheComponents: true,
};

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) {
    const ausentes = variaveisSupabaseAusentes();
    if (ausentes.length > 0) {
      throw new Error(
        `Build interrompido: faltam as variáveis de ambiente ${ausentes.join(", ")}. ` +
          "Copie .env.example para .env.local e preencha os valores.",
      );
    }
  }
  return nextConfig;
}
