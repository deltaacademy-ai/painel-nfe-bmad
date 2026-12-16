import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

async function Sessao() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/auth/login");

  return (
    <div className="flex items-center gap-4 text-sm">
      <span>{data.claims.email}</span>
      <LogoutButton />
    </div>
  );
}

export default function Page() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Painel de NF-e</h1>
        <Suspense>
          <Sessao />
        </Suspense>
      </header>
    </main>
  );
}
