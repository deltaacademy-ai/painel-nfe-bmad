import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";
import { afterEach, describe, expect, it, vi } from "vitest";
import config from "./next.config";

describe("next.config", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("no build de produção, lança citando a variável ausente", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "chave-de-teste");
    expect(() => config(PHASE_PRODUCTION_BUILD)).toThrow("NEXT_PUBLIC_SUPABASE_URL");
  });

  it("no servidor de desenvolvimento, não lança", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
    expect(() => config(PHASE_DEVELOPMENT_SERVER)).not.toThrow();
  });
});
