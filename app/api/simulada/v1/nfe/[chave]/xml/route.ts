import { buscarNota } from "@/lib/nfe-simulada/consulta";

export async function GET(_request: Request, { params }: { params: Promise<{ chave: string }> }) {
  const nota = buscarNota((await params).chave);
  if (!nota) return Response.json({ erro: "NF-e não encontrada" }, { status: 404 });
  if (!nota.arquivos.xml) return Response.json({ erro: "XML indisponível para esta nota" }, { status: 404 });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<!-- XML SIMULADO, sem valor fiscal -->\n<nfeProc><NFe><infNFe Id="NFe${nota.chave}"><ide><nNF>${nota.numero}</nNF><serie>${nota.serie}</serie></ide><emit><CNPJ>${nota.cnpjEmitente}</CNPJ></emit><dest><CNPJ>${nota.destinatario.documento}</CNPJ></dest><total><ICMSTot><vNF>${nota.valorTotal.toFixed(2)}</vNF></ICMSTot></total></infNFe></NFe></nfeProc>\n`;
  return new Response(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "content-disposition": `attachment; filename="${nota.chave}.xml"`,
    },
  });
}
