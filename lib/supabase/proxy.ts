import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { decidirAcesso } from "@/lib/auth/acesso";
import { variaveisSupabaseAusentes } from "./env";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const envAusentes = variaveisSupabaseAusentes();
  let temSessao = false;

  if (envAusentes.length === 0) {
    // With Fluid compute, don't put this client in a global environment
    // variable. Always create a new one on each request.
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value),
            );
            supabaseResponse = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options),
            );
          },
        },
      },
    );

    // Nada entre createServerClient e getClaims(): é aqui que a sessão é
    // renovada, e pular isso derruba usuários sem motivo aparente.
    const { data } = await supabase.auth.getClaims();
    temSessao = Boolean(data?.claims);
  }

  const { pathname, search } = request.nextUrl;
  const decisao = decidirAcesso({ pathname, search, temSessao, envAusentes });

  switch (decisao.tipo) {
    case "recusar":
      return new NextResponse(
        `Configuração incompleta: faltam as variáveis de ambiente ${decisao.ausentes.join(", ")}. ` +
          "Copie .env.example para .env.local e preencha os valores.",
        { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } },
      );
    case "redirecionar": {
      const resposta = NextResponse.redirect(new URL(decisao.para, request.url));
      // Leva junto os cookies que o Supabase acabou de gravar ou apagar.
      supabaseResponse.cookies.getAll().forEach((cookie) => resposta.cookies.set(cookie));
      return resposta;
    }
    case "passar":
      // Devolva supabaseResponse como está: trocar de objeto sem copiar os
      // cookies dessincroniza navegador e servidor e encerra a sessão.
      return supabaseResponse;
  }
}
