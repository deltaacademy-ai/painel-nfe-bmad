import { describe, expect, it } from "vitest";
import { destinoSeguro } from "./destino";

describe("destinoSeguro", () => {
  it("aceita caminho interno e preserva a query", () => {
    expect(destinoSeguro("/nota/abc?x=1")).toBe("/nota/abc?x=1");
    expect(destinoSeguro("/")).toBe("/");
  });

  it.each([
    ["//evil.example"],
    ["/\\evil.example"],
    ["https://evil.example"],
    ["evil"],
    [""],
  ])("recusa %j e devolve /", (next) => {
    expect(destinoSeguro(next)).toBe("/");
  });

  it("recusa destino ausente", () => {
    expect(destinoSeguro(null)).toBe("/");
  });

  it.each([["/\t/evil.example"], ["/\n/x"], ["/\r/x"], ["/\u0000/x"]])(
    "recusa caractere de controle em %j",
    (next) => {
      expect(destinoSeguro(next)).toBe("/");
    },
  );

  it("recusa a quebra de linha que chega decodificada de %0a", () => {
    const next = new URLSearchParams("next=/%0a/x").get("next");
    expect(destinoSeguro(next)).toBe("/");
  });
});
