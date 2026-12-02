import { resumoPorSituacao } from "@/lib/nfe-simulada/consulta";
import { erro400, lerFiltro } from "@/lib/nfe-simulada/http";

export function GET(request: Request) {
  const filtro = lerFiltro(new URL(request.url).searchParams);
  if ("erro" in filtro) return erro400(filtro.erro);
  return Response.json(resumoPorSituacao(filtro));
}
