// Dados sintéticos de NF-e para a API simulada. Nada aqui é real: CNPJs, nomes e chaves
// são gerados com dígito verificador válido para passar em validação de formato.
// O gerador é determinístico (mesma semente, mesmos dados), para teste e aula serem reprodutíveis.

export type Situacao =
  | "autorizada"
  | "rejeitada"
  | "cancelada"
  | "denegada"
  | "em_processamento";

export type TipoEvento =
  | "envio"
  | "autorizacao"
  | "rejeicao"
  | "cancelamento"
  | "denegacao";

export interface Empresa {
  cnpj: string;
  razaoSocial: string;
  uf: string;
}

export interface Evento {
  tipo: TipoEvento;
  dataHora: string;
  codigo?: string;
  descricao: string;
}

export interface Nfe {
  chave: string;
  numero: number;
  serie: number;
  cnpjEmitente: string;
  destinatario: { documento: string; nome: string };
  valorTotal: number;
  dataEmissao: string;
  situacao: Situacao;
  eventos: Evento[];
  arquivos: { xml: boolean; danfe: boolean };
  reenvioDe?: string;
  reenviadaComo?: string;
}

const REJEICOES: Array<[string, string]> = [
  ["204", "Duplicidade de NF-e"],
  ["225", "Falha no schema XML"],
  ["539", "Duplicidade de NF-e com diferença na chave de acesso"],
  ["778", "Informado NCM inexistente"],
];

const DESTINATARIOS = [
  "Comércio Exemplo Beta Ltda",
  "Distribuidora Fictícia Gama Ltda",
  "Mercado Modelo Delta Ltda",
  "Indústria Teste Épsilon S.A.",
  "Loja Simulada Zeta Ltda",
  "Atacado Amostra Eta Ltda",
];

/** Gerador pseudoaleatório determinístico (mulberry32). */
export function criarAleatorio(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function digitoMod11(base: string, pesos: number[]): number {
  const soma = base
    .split("")
    .reduce((acc, d, i) => acc + Number(d) * pesos[i], 0);
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

/** Completa os 12 primeiros dígitos de um CNPJ com os 2 dígitos verificadores. */
export function cnpjComDigitos(base12: string): string {
  const p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const d1 = digitoMod11(base12, p1);
  const p2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const d2 = digitoMod11(base12 + d1, p2);
  return `${base12}${d1}${d2}`;
}

export function cnpjValido(cnpj: string): boolean {
  return /^\d{14}$/.test(cnpj) && cnpjComDigitos(cnpj.slice(0, 12)) === cnpj;
}

/** Dígito verificador da chave de acesso (módulo 11, pesos 2 a 9 da direita pra esquerda). */
export function digitoChave(base43: string): number {
  let soma = 0;
  let peso = 2;
  for (let i = base43.length - 1; i >= 0; i--) {
    soma += Number(base43[i]) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

export function chaveValida(chave: string): boolean {
  return (
    /^\d{44}$/.test(chave) &&
    digitoChave(chave.slice(0, 43)) === Number(chave[43])
  );
}

function montarChave(
  empresa: Empresa,
  data: Date,
  serie: number,
  numero: number,
  codigo: number,
): string {
  const cUF = "28"; // Sergipe, só pra ter um código de UF válido
  const aamm = `${String(data.getUTCFullYear()).slice(2)}${String(data.getUTCMonth() + 1).padStart(2, "0")}`;
  const base =
    cUF +
    aamm +
    empresa.cnpj +
    "55" +
    String(serie).padStart(3, "0") +
    String(numero).padStart(9, "0") +
    "1" +
    String(codigo).padStart(8, "0");
  return base + digitoChave(base);
}

export const EMPRESAS: Empresa[] = [
  { cnpj: cnpjComDigitos("112223330001"), razaoSocial: "Empresa Exemplo Alfa Ltda", uf: "SE" },
  { cnpj: cnpjComDigitos("445556660001"), razaoSocial: "Empresa Exemplo Beta Ltda", uf: "SP" },
  { cnpj: cnpjComDigitos("778889990001"), razaoSocial: "Empresa Exemplo Gama Ltda", uf: "BA" },
];

function iso(d: Date): string {
  return d.toISOString().replace(".000Z", "Z");
}

/**
 * Gera as notas de saída dos últimos `dias` a partir de `referencia`.
 * Distribuição aproximada: 84% autorizadas, 8% rejeitadas (metade com reenvio autorizado),
 * 4% canceladas, 2% denegadas e 2% em processamento.
 */
export function gerarNotas(
  referencia = new Date("2026-12-01T12:00:00Z"),
  dias = 60,
  semente = 20261202,
): Nfe[] {
  const rnd = criarAleatorio(semente);
  const notas: Nfe[] = [];
  const proximoNumero = new Map(EMPRESAS.map((e) => [e.cnpj, 1000]));

  for (let d = dias - 1; d >= 0; d--) {
    for (const empresa of EMPRESAS) {
      const porDia = 1 + Math.floor(rnd() * 3);
      for (let k = 0; k < porDia; k++) {
        const emissao = new Date(referencia.getTime() - d * 86400000);
        emissao.setUTCHours(11 + Math.floor(rnd() * 9), Math.floor(rnd() * 60), 0, 0);
        const numero = proximoNumero.get(empresa.cnpj)!;
        proximoNumero.set(empresa.cnpj, numero + 1);
        const destIdx = Math.floor(rnd() * DESTINATARIOS.length);
        const nota: Nfe = {
          chave: montarChave(empresa, emissao, 1, numero, Math.floor(rnd() * 1e8)),
          numero,
          serie: 1,
          cnpjEmitente: empresa.cnpj,
          destinatario: {
            documento: cnpjComDigitos(`9${String(destIdx).padStart(3, "0")}0000000`.slice(0, 8) + "0001"),
            nome: DESTINATARIOS[destIdx],
          },
          valorTotal: Math.round((150 + rnd() * 24850) * 100) / 100,
          dataEmissao: iso(emissao),
          situacao: "autorizada",
          eventos: [{ tipo: "envio", dataHora: iso(emissao), descricao: "Lote enviado à SEFAZ" }],
          arquivos: { xml: true, danfe: true },
        };
        const sorte = rnd();
        const depois = (min: number) => iso(new Date(emissao.getTime() + min * 60000));

        if (sorte < 0.08) {
          const [codigo, motivo] = REJEICOES[Math.floor(rnd() * REJEICOES.length)];
          nota.situacao = "rejeitada";
          nota.arquivos = { xml: false, danfe: false };
          nota.eventos.push({ tipo: "rejeicao", dataHora: depois(1), codigo, descricao: motivo });
          notas.push(nota);
          if (rnd() < 0.5) {
            const numeroReenvio = proximoNumero.get(empresa.cnpj)!;
            proximoNumero.set(empresa.cnpj, numeroReenvio + 1);
            const reenvio: Nfe = {
              ...nota,
              chave: montarChave(empresa, emissao, 1, numeroReenvio, Math.floor(rnd() * 1e8)),
              numero: numeroReenvio,
              dataEmissao: depois(40),
              situacao: "autorizada",
              arquivos: { xml: true, danfe: rnd() < 0.85 },
              eventos: [
                { tipo: "envio", dataHora: depois(40), descricao: "Lote reenviado à SEFAZ" },
                { tipo: "autorizacao", dataHora: depois(41), codigo: "100", descricao: "Autorizado o uso da NF-e" },
              ],
              reenvioDe: nota.chave,
            };
            nota.reenviadaComo = reenvio.chave;
            notas.push(reenvio);
          }
          continue;
        }

        nota.eventos.push({ tipo: "autorizacao", dataHora: depois(1), codigo: "100", descricao: "Autorizado o uso da NF-e" });
        if (sorte < 0.12) {
          nota.situacao = "cancelada";
          nota.eventos.push({ tipo: "cancelamento", dataHora: depois(180), codigo: "135", descricao: "Evento de cancelamento registrado" });
        } else if (sorte < 0.14) {
          nota.situacao = "denegada";
          nota.arquivos = { xml: true, danfe: false };
          nota.eventos.splice(1, 1, { tipo: "denegacao", dataHora: depois(1), codigo: "302", descricao: "Uso denegado: irregularidade fiscal do destinatário" });
        } else if (sorte < 0.16 && d === 0) {
          nota.situacao = "em_processamento";
          nota.eventos.splice(1, 1);
          nota.arquivos = { xml: false, danfe: false };
        } else if (rnd() < 0.1) {
          nota.arquivos.danfe = false; // cenário em que a API não devolve o DANFE
        }
        notas.push(nota);
      }
    }
  }
  return notas;
}

export const NOTAS: Nfe[] = gerarNotas();
