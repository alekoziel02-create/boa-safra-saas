import { createClient } from "@/lib/supabase/client";

export interface IntegradoFilters {
  search?: string;
  safra?: string;
  uf?: string;
  municipio?: string;
  responsavel?: string;
  cultivar?: string;
  status_plantio?: string;
  tipo_campo?: string;
  tipo_contrato?: string;
  page?: number;
  pageSize?: number;
}

export async function getIntegradoList({
  search = "",
  safra = "",
  uf = "",
  municipio = "",
  responsavel = "",
  cultivar = "",
  status_plantio = "",
  tipo_campo = "",
  tipo_contrato = "",
  page = 1,
  pageSize = 20,
}: IntegradoFilters = {}) {
  const supabase = createClient();
  let query = supabase
    .from("integrado")
    .select("*", { count: "exact" })
    .order("nome_produtor")
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (search) {
    query = query.or(
      `nome_produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%`
    );
  }
  if (safra) query = query.eq("safra", safra);
  if (uf) query = query.eq("uf", uf);
  if (municipio) query = query.ilike("municipio", `%${municipio}%`);
  if (responsavel) query = query.ilike("responsavel", `%${responsavel}%`);
  if (cultivar) query = query.ilike("cultivar", `%${cultivar}%`);
  if (status_plantio) query = query.eq("status_plantio", status_plantio);
  if (tipo_campo) query = query.eq("tipo_campo", tipo_campo);
  if (tipo_contrato) query = query.eq("tipo_contrato", tipo_contrato);

  return query;
}

export async function getIntegradoKpis() {
  const supabase = createClient();
  return supabase.from("integrado_kpis").select("*").single();
}

export async function getIntegradoFilterOptions() {
  const supabase = createClient();
  const [safras, ufs, statuses, tipos, contratos] = await Promise.all([
    supabase.from("integrado").select("safra").order("safra"),
    supabase.from("integrado").select("uf").order("uf"),
    supabase.from("integrado").select("status_plantio").order("status_plantio"),
    supabase.from("integrado").select("tipo_campo").order("tipo_campo"),
    supabase.from("integrado").select("tipo_contrato").order("tipo_contrato"),
  ]);
  return {
    safras: Array.from(new Set(safras.data?.map((r) => r.safra).filter(Boolean) as string[])),
    ufs: Array.from(new Set(ufs.data?.map((r) => r.uf).filter(Boolean) as string[])),
    statuses: Array.from(new Set(statuses.data?.map((r) => r.status_plantio).filter(Boolean) as string[])),
    tiposCampo: Array.from(new Set(tipos.data?.map((r) => r.tipo_campo).filter(Boolean) as string[])),
    tiposContrato: Array.from(new Set(contratos.data?.map((r) => r.tipo_contrato).filter(Boolean) as string[])),
  };
}
