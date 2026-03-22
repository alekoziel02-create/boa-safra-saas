import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { z } from "zod";

const rowSchema = z.object({
  nome: z.string().min(1),
  cpf_cnpj: z.string().optional().nullable(),
  codigo_postal: z.string().optional().nullable(),
  regiao: z.string().optional().nullable(),
  rua: z.string().optional().nullable(),
  cidade: z.string().optional().nullable(),
  bairro: z.string().optional().nullable(),
  uf: z.string().optional().nullable(),
  inscricao_estadual: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const role = user?.app_metadata?.role;

  if (role !== "admin") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const body = await req.json();
  const rows = z.array(rowSchema).parse(body);

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("cadastro")
    .upsert(rows, { onConflict: "cpf_cnpj" })
    .select();

  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ count: data?.length ?? 0 });
}
