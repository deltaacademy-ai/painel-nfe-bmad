import { describe, expect, it } from "vitest";
import { decidirAcesso, type PedidoDeAcesso } from "./acesso";

function pedido(parcial: Partial<PedidoDeAcesso>): PedidoDeAcesso {
  return { pathname: "/", search: "", temSessao: false, envAusentes: [], ...parcial };
}

describe("decidirAcesso", () => {
  it("sem sessão em rota privada, redireciona com caminho e query no next", () => {
    expect(decidirAcesso(pedido({ pathname: "/resumo", search: "?de=2026-12-01" }))).toEqual({
      tipo: "redirecionar",
      para: "/auth/login?next=%2Fresumo%3Fde%3D2026-12-01",
    });
  });

  it("sem sessão em /, redireciona para o login com next=/", () => {
    expect(decidirAcesso(pedido({ pathname: "/" }))).toEqual({
      tipo: "redirecionar",
      para: "/auth/login?next=%2F",
    });
  });

  it.each([
    "/auth/login",
    "/auth/forgot-password",
    "/auth/confirm",
    "/auth/update-password",
    "/auth/error",
  ])("sem sessão em %s (pública), passa", (pathname) => {
    expect(decidirAcesso(pedido({ pathname }))).toEqual({ tipo: "passar" });
  });

  it.each(["/auth/login-x", "/auth/qualquer", "/login", "/auth"])(
    "sem sessão em %s (prefixo parecido), trata como privada",
    (pathname) => {
      expect(decidirAcesso(pedido({ pathname }))).toEqual({
        tipo: "redirecionar",
        para: `/auth/login?next=${encodeURIComponent(pathname)}`,
      });
    },
  );

  it("caminho que viraria destino externo cai em next=/", () => {
    expect(decidirAcesso(pedido({ pathname: "//evil.example" }))).toEqual({
      tipo: "redirecionar",
      para: "/auth/login?next=%2F",
    });
  });

  it("com sessão, passa em rota privada", () => {
    expect(decidirAcesso(pedido({ pathname: "/resumo", temSessao: true }))).toEqual({
      tipo: "passar",
    });
  });

  it.each([
    [["NEXT_PUBLIC_SUPABASE_URL"]],
    [["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]],
    [["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]],
  ])("sem as variáveis %j, recusa e lista as ausentes", (envAusentes) => {
    expect(decidirAcesso(pedido({ envAusentes }))).toEqual({
      tipo: "recusar",
      ausentes: envAusentes,
    });
  });

  it("sem as variáveis, recusa até rota pública e sessão aberta", () => {
    const envAusentes = ["NEXT_PUBLIC_SUPABASE_URL"];
    expect(decidirAcesso(pedido({ pathname: "/auth/login", envAusentes })).tipo).toBe("recusar");
    expect(decidirAcesso(pedido({ temSessao: true, envAusentes })).tipo).toBe("recusar");
  });
});
