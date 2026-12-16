import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const verifyOtp = vi.fn();
const exchangeCodeForSession = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { verifyOtp, exchangeCodeForSession } }),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
}));

async function destinoDe(query: string): Promise<string> {
  try {
    await GET(new NextRequest(`http://localhost:3000/auth/confirm${query}`));
  } catch (e) {
    const mensagem = (e as Error).message;
    if (mensagem.startsWith("REDIRECT:")) return mensagem.slice("REDIRECT:".length);
    throw e;
  }
  throw new Error("GET não redirecionou");
}

describe("GET /auth/confirm", () => {
  beforeEach(() => {
    verifyOtp.mockReset();
    exchangeCodeForSession.mockReset();
  });

  it("link válido com token_hash vai para o next validado", async () => {
    verifyOtp.mockResolvedValue({ error: null });
    expect(await destinoDe("?token_hash=abc&type=recovery&next=/auth/update-password")).toBe(
      "/auth/update-password",
    );
    expect(verifyOtp).toHaveBeenCalledWith({ type: "recovery", token_hash: "abc" });
  });

  it("next externo cai em /", async () => {
    verifyOtp.mockResolvedValue({ error: null });
    expect(await destinoDe("?token_hash=abc&type=recovery&next=//evil.example")).toBe("/");
  });

  it("verifyOtp com erro vai para /auth/error sem query", async () => {
    verifyOtp.mockResolvedValue({ error: { message: "Token has expired or is invalid" } });
    expect(await destinoDe("?token_hash=abc&type=recovery")).toBe("/auth/error");
  });

  it("sem type vai para /auth/error sem chamar o Supabase", async () => {
    expect(await destinoDe("?token_hash=abc")).toBe("/auth/error");
    expect(verifyOtp).not.toHaveBeenCalled();
  });

  it("code válido troca pela sessão e vai para o next validado", async () => {
    exchangeCodeForSession.mockResolvedValue({ error: null });
    expect(await destinoDe("?code=xyz&next=/auth/update-password")).toBe("/auth/update-password");
    expect(exchangeCodeForSession).toHaveBeenCalledWith("xyz");
  });

  it("code com erro vai para /auth/error sem query", async () => {
    exchangeCodeForSession.mockResolvedValue({ error: { message: "invalid flow state" } });
    expect(await destinoDe("?code=xyz&next=/auth/update-password")).toBe("/auth/error");
  });
});
