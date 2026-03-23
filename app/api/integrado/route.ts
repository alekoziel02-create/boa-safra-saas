import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

async function getCallerRole(): Promise<string | null> {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (user?.app_metadata?.role as string) ?? null;
}

const IntegradoSchema = z.object({
  cadastro_id: z.string().uuid().nullable().optional(),
  cod_fornecedor: z.string().nullable().optional(),
  codigo: z.string().nullable().optional(),
  codigo_coop: z.string().nullable().optional(),
  renasem: z.string().nullable().optional(),
  art: z.string().nullable().optional(),
  nome_produtor: z.string().min(1, "Nome do produtor é obrigatório"),
  tipo_contrato: z.string().nullable().optional(),
  local_beneficiamento: z.string().nullable().optional(),
  safra: z.string().nullable().optional(),
  inscricao_estadual: z.string().nullable().optional(),
  integrado: z.string().nullable().optional(),
  propriedade: z.string().nullable().optional(),
  municipio: z.string().nullable().optional(),
  uf: z.string().nullable().optional(),
  cod_responsavel: z.string().nullable().optional(),
  responsavel: z.string().nullable().optional(),
  assistente: z.string().nullable().optional(),
  cultivar: z.string().nullable().optional(),
  obtentor: z.string().nullable().optional(),
  tecnologia: z.string().nullable().optional(),
  area_ha: z.number().nullable().optional(),
  meta_ha: z.number().nullable().optional(),
  area_plantada_ha: z.number().nullable().optional(),
  diferenca: z.number().nullable().optional(),
  yield_val: z.number().nullable().optional(),
  toneladas: z.number().nullable().optional(),
  status_plantio: z.enum(["CULTIVANDO","COLHENDO","COLHIDO","FINALIZADO","AGUARDANDO"]).nullable().optional(),
  tipo_campo: z.string().nullable().optional(),
  produtividade_est_ton: z.number().nullable().optional(),
  status_pedido: z.string().nullable().optional(),
  nr_pedido: z.string().nullable().optional(),
  nr_contrato: z.string().nullable().optional(),
  cultivar_uf: z.string().nullable().optional(),
  pop_recomendada: z.number().nullable().optional(),
  pop_plantada: z.number().nullable().optional(),
  volume_calculado_bag: z.number().nullable().optional(),
  volume_bag: z.number().nullable().optional(),
  volume_diferenca_bag: z.number().nullable().optional(),
  tratamento: z.string().nullable().optional(),
  valor_total: z.number().nullable().optional(),
  valor_ha: z.number().nullable().optional(),
  obs: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  if ((await getCallerRole()) !== "admin")
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });

  const body = await req.json();
  const parsed = IntegradoSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("integrado")
    .insert(parsed.data)
    .select()
    .single();
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}

export async function PUT(req: NextRequest) {
  if ((await getCallerRole()) !== "admin")
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });

  const { id, ...body } = await req.json();
  if (!id)
    return NextResponse.json({ error: "ID obrigatório" }, { status: 422 });

  const parsed = IntegradoSchema.partial().safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("integrado")
    .update(parsed.data)
    .eq("id", id)
    .select()
    .single();
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
