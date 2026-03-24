import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const CadastroSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  cpf_cnpj: z.string().nullable().optional(),
  codigo_postal: z.string().nullable().optional(),
  regiao: z.string().nullable().optional(),
  rua: z.string().nullable().optional(),
  cidade: z.string().nullable().optional(),
  bairro: z.string().nullable().optional(),
  uf: z.string().nullable().optional(),
  inscricao_estadual: z.string().nullable().optional(),
});

async function getCallerRole(): Promise<string | null> {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (user?.app_metadata?.role as string) ?? null;
}

export async function POST(req: NextRequest) {
  const role = await getCallerRole();
  if (role !== "admin") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const parsed = CadastroSchema.safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("cadastro")
    .insert(parsed.data)
    .select()
    .single();

  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const role = await getCallerRole();
  if (role !== "admin") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const raw = await req.json();
  const { id } = raw;
  const parsed = CadastroSchema.partial().safeParse(raw);
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("cadastro")
    .update(parsed.data)
    .eq("id", id)
    .select()
    .single();

  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
