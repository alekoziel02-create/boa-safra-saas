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

const CampoSchema = z.object({
  integrado_id: z.string().uuid().nullable().optional(),
  codigo_coop: z.string().nullable().optional(),
  codigo_campo: z.string().nullable().optional(),
  renasem: z.string().nullable().optional(),
  produtor: z.string().min(1, "Produtor é obrigatório"),
  local_beneficiamento: z.string().nullable().optional(),
  safra: z.string().nullable().optional(),
  cooperado: z.string().nullable().optional(),
  cpf_cnpj: z.string().nullable().optional(),
  propriedade: z.string().nullable().optional(),
  inscricao_estadual: z.string().nullable().optional(),
  talhao: z.string().nullable().optional(),
  irrigacao: z.string().nullable().optional(),
  municipio: z.string().nullable().optional(),
  uf: z.string().nullable().optional(),
  responsavel: z.string().nullable().optional(),
  assistente: z.string().nullable().optional(),
  cultivar: z.string().nullable().optional(),
  obtentor: z.string().nullable().optional(),
  tecnologia: z.string().nullable().optional(),
  cat_base: z.string().nullable().optional(),
  cat_inscricao: z.string().nullable().optional(),
  area_ha: z.number().nullable().optional(),
  estande: z.number().nullable().optional(),
  cultura_anterior: z.string().nullable().optional(),
  produtividade_sc60kg: z.number().nullable().optional(),
  volume_kg: z.number().nullable().optional(),
  ciclo: z.string().nullable().optional(),
  data_base: z.string().nullable().optional(),
  data_plantio_inicio: z.string().nullable().optional(),
  data_plantio_fim: z.string().nullable().optional(),
  mes: z.string().nullable().optional(),
  semana_plantio: z.string().nullable().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  prazo_inscricao: z.string().nullable().optional(),
  prev_florescimento: z.string().nullable().optional(),
  prev_enchimento: z.string().nullable().optional(),
  estadio_fenologico: z.string().nullable().optional(),
  prev_colheita: z.string().nullable().optional(),
  prev_semana_colheita: z.string().nullable().optional(),
  situacao: z.string().nullable().optional(),
  data_colheita: z.string().nullable().optional(),
  area_colhida: z.number().nullable().optional(),
  area_descartada: z.number().nullable().optional(),
  nota: z.string().nullable().optional(),
  motivo: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  if ((await getCallerRole()) !== "admin")
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });

  const body = await req.json();
  const parsed = CampoSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("campos")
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

  const parsed = CampoSchema.partial().safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("campos")
    .update(parsed.data)
    .eq("id", id)
    .select()
    .single();
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
