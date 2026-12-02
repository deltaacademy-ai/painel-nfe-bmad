import { buscarNota } from "@/lib/nfe-simulada/consulta";

// O DANFE real é um PDF. Aqui sai um texto simples, pra testar download e indisponibilidade.
export async function GET(_request: Request, { params }: { params: Promise<{ chave: string }> }) {
  const nota = buscarNota((await params).chave);
  if (!nota) return Response.json({ erro: "NF-e não encontrada" }, { status: 404 });
  if (!nota.arquivos.danfe) return Response.json({ erro: "DANFE indisponível para esta nota" }, { status: 404 });
  const texto = `DANFE SIMULADO, sem valor fiscal\nChave: ${nota.chave}\nNúmero: ${nota.numero} Série: ${nota.serie}\nEmitente: ${nota.cnpjEmitente}\nDestinatário: ${nota.destinatario.nome}\nValor: R$ ${nota.valorTotal.toFixed(2)}\n`;
  return new Response(texto, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "content-disposition": `attachment; filename="danfe-${nota.chave}.txt"`,
    },
  });
}
