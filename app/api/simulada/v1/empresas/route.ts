import { listarEmpresas } from "@/lib/nfe-simulada/consulta";

export function GET() {
  return Response.json({ itens: listarEmpresas() });
}
