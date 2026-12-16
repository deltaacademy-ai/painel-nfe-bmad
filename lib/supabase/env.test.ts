import { afterEach, describe, expect, it, vi } from "vitest";
import { variaveisSupabaseAusentes } from "./env";

describe("variaveisSupabaseAusentes", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("as duas presentes dão lista vazia", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://supabase.exemplo.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "chave-de-teste");
    expect(variaveisSupabaseAusentes()).toEqual([]);
  });

  it.each([
    ["ausente", undefined],
    ["vazia", ""],
    ["só espaços", "  "],
  ])("URL %s conta como ausente", (_caso, valor) => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", valor);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "chave-de-teste");
    expect(variaveisSupabaseAusentes()).toEqual(["NEXT_PUBLIC_SUPABASE_URL"]);
  });

  it.each([
    ["ausente", undefined],
    ["vazia", ""],
    ["só espaços", "  "],
  ])("chave %s conta como ausente", (_caso, valor) => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://supabase.exemplo.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", valor);
    expect(variaveisSupabaseAusentes()).toEqual(["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]);
  });
});
