import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { updateSession } from "./proxy";

type CookiesOpcoes = {
  cookies: {
    setAll: (cookies: { name: string; value: string; options: object }[]) => void;
  };
};

const estado = vi.hoisted(() => ({
  claims: null as object | null,
  cookieGravado: null as { name: string; value: string } | null,
}));

const createServerClient = vi.hoisted(() =>
  vi.fn((_url: string, _chave: string, { cookies }: CookiesOpcoes) => ({
    auth: {
      getClaims: async () => {
        if (estado.cookieGravado) cookies.setAll([{ ...estado.cookieGravado, options: {} }]);
        return { data: estado.claims ? { claims: estado.claims } : null };
      },
    },
  })),
);

vi.mock("@supabase/ssr", () => ({ createServerClient }));

function pedir(caminho: string) {
  return new NextRequest(`http://localhost:3000${caminho}`);
}

describe("updateSession", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://supabase.exemplo.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "chave-de-teste");
    estado.claims = null;
    estado.cookieGravado = null;
    createServerClient.mockClear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("sem claims, redireciona para o login com caminho e query no next", async () => {
    const resposta = await updateSession(pedir("/resumo?de=2026-12-01"));
    expect(resposta.status).toBe(307);
    expect(
      resposta.headers.get("location")?.endsWith("/auth/login?next=%2Fresumo%3Fde%3D2026-12-01"),
    ).toBe(true);
  });

  it("o cookie gravado pelo Supabase antes do redirect segue na resposta", async () => {
    estado.cookieGravado = { name: "sb-teste-auth-token", value: "" };
    const resposta = await updateSession(pedir("/resumo"));
    expect(resposta.status).toBe(307);
    expect(resposta.cookies.get("sb-teste-auth-token")).toBeDefined();
  });

  it("com a URL vazia, responde 500 citando a variável sem criar o cliente", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    const resposta = await updateSession(pedir("/"));
    expect(resposta.status).toBe(500);
    expect(await resposta.text()).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(createServerClient).not.toHaveBeenCalled();
  });

  it("com claims, deixa passar", async () => {
    estado.claims = { sub: "id-de-teste", email: "pessoa@exemplo.com" };
    const resposta = await updateSession(pedir("/resumo"));
    expect(resposta.status).toBe(200);
    expect(resposta.headers.get("location")).toBeNull();
    expect(resposta.headers.get("x-middleware-next")).toBe("1");
  });
});
