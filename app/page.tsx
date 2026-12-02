import { EnvVarWarning } from "@/components/env-var-warning";
import { AuthButton } from "@/components/auth-button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { hasEnvVars } from "@/lib/utils";
import Link from "next/link";
import { Suspense } from "react";

const FASES = [
  {
    encontro: "1",
    fase: "Análise: brainstorm e brief",
    situacao: "Rodada. O brief espera a aprovação do PO no gate 1",
  },
  { encontro: "2", fase: "Planejamento: PRD", situacao: "Próximo passo" },
  {
    encontro: "3",
    fase: "Solução: protótipo, arquitetura e histórias",
    situacao: "A fazer",
  },
  {
    encontro: "4",
    fase: "Implementação: código, testes e deploy",
    situacao: "A fazer",
  },
];

const API = "/api/simulada/v1";

const ROTAS = [
  { href: `${API}/empresas`, titulo: "Empresas", detalhe: "As 3 empresas fictícias" },
  {
    href: `${API}/nfe/resumo?de=2026-11-01&ate=2026-11-30`,
    titulo: "Resumo de novembro",
    detalhe: "Totais por situação da nota",
  },
  {
    href: `${API}/nfe?situacao=rejeitada&porPagina=5`,
    titulo: "Notas rejeitadas",
    detalhe: "As 5 mais recentes",
  },
];

const CONTRATO =
  "https://github.com/deltaacademy-ai/painel-nfe-bmad/blob/main/docs/contexto/api-nfe-simulada.md";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <nav className="w-full flex justify-center border-b border-b-foreground/10 h-16">
        <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
          <Link href="/" className="font-semibold">
            Painel de NF-e
          </Link>
          {!hasEnvVars ? (
            <EnvVarWarning />
          ) : (
            <Suspense>
              <AuthButton />
            </Suspense>
          )}
        </div>
      </nav>

      <div className="flex-1 w-full max-w-5xl flex flex-col gap-16 p-5 py-16">
        <section className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            Prática com BMad · Grupo Skill e Delta Academy
          </p>
          <h1 className="text-4xl font-bold">Painel de NF-e</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Acompanhamento e consulta de NF-e emitida, construído de ponta a
            ponta com o BMad Method. A tela do painel ainda não existe: ela
            nasce das histórias do encontro 3.
          </p>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">Em que fase está</h2>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="p-3 font-medium">Encontro</th>
                  <th className="p-3 font-medium">Fase do BMad</th>
                  <th className="p-3 font-medium">Situação</th>
                </tr>
              </thead>
              <tbody>
                {FASES.map((f) => (
                  <tr key={f.encontro} className="border-t">
                    <td className="p-3">{f.encontro}</td>
                    <td className="p-3">{f.fase}</td>
                    <td className="p-3 text-muted-foreground">{f.situacao}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted-foreground">
            Os artefatos ficam em{" "}
            <code className="text-xs">_bmad-output/planning-artifacts/</code>.
          </p>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">API de NF-e simulada</h2>
          <p className="text-muted-foreground max-w-2xl">
            Dados sintéticos, sem nenhum dado real. Ela faz o papel da API do
            Grupo Skill até o contrato real chegar.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {ROTAS.map((r) => (
              <a
                key={r.href}
                href={r.href}
                target="_blank"
                rel="noreferrer"
                className="border rounded-lg p-4 flex flex-col gap-1 hover:bg-muted/50 transition-colors"
              >
                <span className="font-medium">{r.titulo}</span>
                <span className="text-sm text-muted-foreground">
                  {r.detalhe}
                </span>
              </a>
            ))}
          </div>
          <a
            href={CONTRATO}
            target="_blank"
            rel="noreferrer"
            className="text-sm underline underline-offset-4"
          >
            Contrato provisório da API
          </a>
        </section>
      </div>

      <footer className="w-full flex items-center justify-center border-t text-xs gap-8 py-10">
        <p className="text-muted-foreground">
          Delta Academy · BMad Method 6.12.4
        </p>
        <ThemeSwitcher />
      </footer>
    </main>
  );
}
