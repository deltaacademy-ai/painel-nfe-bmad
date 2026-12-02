import { describe, expect, it } from "vitest";
import { buscarNota, filtrarNotas, listarNotas, resumoPorSituacao } from "./consulta";
import { EMPRESAS, NOTAS, chaveValida, cnpjComDigitos, cnpjValido, gerarNotas } from "./dados";

describe("dados sintéticos", () => {
  it("calcula o dígito do CNPJ como a Receita", () => {
    expect(cnpjComDigitos("112223330001")).toBe("11222333000181");
    expect(cnpjValido("11222333000181")).toBe(true);
    expect(cnpjValido("11222333000180")).toBe(false);
  });

  it("gera CNPJs de empresa e chaves de acesso válidos", () => {
    for (const e of EMPRESAS) expect(cnpjValido(e.cnpj)).toBe(true);
    for (const n of NOTAS) {
      expect(chaveValida(n.chave)).toBe(true);
      expect(n.chave.slice(6, 20)).toBe(n.cnpjEmitente);
    }
  });

  it("é determinístico", () => {
    expect(gerarNotas()).toEqual(gerarNotas());
  });

  it("tem todas as situações e chaves únicas", () => {
    const situacoes = new Set(NOTAS.map((n) => n.situacao));
    for (const s of ["autorizada", "rejeitada", "cancelada", "denegada"]) expect(situacoes.has(s as never)).toBe(true);
    expect(new Set(NOTAS.map((n) => n.chave)).size).toBe(NOTAS.length);
  });

  it("liga rejeição ao reenvio autorizado nos dois sentidos", () => {
    const reenvios = NOTAS.filter((n) => n.reenvioDe);
    expect(reenvios.length).toBeGreaterThan(0);
    for (const r of reenvios) {
      const original = buscarNota(r.reenvioDe!);
      expect(original?.situacao).toBe("rejeitada");
      expect(original?.reenviadaComo).toBe(r.chave);
      expect(r.situacao).toBe("autorizada");
    }
  });

  it("tem nota autorizada sem DANFE, pra testar o download indisponível", () => {
    expect(NOTAS.some((n) => n.situacao === "autorizada" && !n.arquivos.danfe)).toBe(true);
  });
});

describe("consulta", () => {
  const [alfa] = EMPRESAS;

  it("filtra por CNPJ e o resumo bate com a lista", () => {
    const resumo = resumoPorSituacao({ cnpj: [alfa.cnpj] });
    const lista = filtrarNotas({ cnpj: [alfa.cnpj] });
    expect(resumo.total).toBe(lista.length);
    expect(lista.every((n) => n.cnpjEmitente === alfa.cnpj)).toBe(true);
    expect(Object.values(resumo.porSituacao).reduce((a, b) => a + b, 0)).toBe(resumo.total);
  });

  it("busca destinatário por nome sem acento e por documento", () => {
    const alvo = NOTAS[0].destinatario;
    expect(filtrarNotas({ destinatario: alvo.documento }).length).toBeGreaterThan(0);
    expect(filtrarNotas({ destinatario: "INDUSTRIA TESTE" }).every((n) => n.destinatario.nome.startsWith("Indústria"))).toBe(true);
  });

  it("pagina e devolve a lista sem eventos", () => {
    const pagina = listarNotas({ porPagina: 10, pagina: 2 });
    expect(pagina.itens).toHaveLength(10);
    expect(pagina.itens[0]).not.toHaveProperty("eventos");
  });
});
