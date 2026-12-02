import { buscarNota } from "@/lib/nfe-simulada/consulta";

export async function GET(_request: Request, { params }: { params: Promise<{ chave: string }> }) {
  const nota = buscarNota((await params).chave);
  if (!nota) return Response.json({ erro: "NF-e não encontrada" }, { status: 404 });
  return Response.json(nota);
}
