import { createClient } from "@/lib/supabase/client";

export interface CampoFilters {
  search?: string;
  produtor?: string;
  local_beneficiamento?: string;
  cooperado?: string;
  propriedade?: string;
  cultivar?: string;
  talhao?: string;
  data_plantio_inicio_from?: string;
  data_plantio_inicio_to?: string;
  data_colheita_from?: string;
  data_colheita_to?: string;
  page?: number;
  pageSize?: number;
}

export async function getCampoList({
  search = "",
  produtor = "",
  local_beneficiamento = "",
  cooperado = "",
  propriedade = "",
  cultivar = "",
  talhao = "",
  data_plantio_inicio_from = "",
  data_plantio_inicio_to = "",
  data_colheita_from = "",
  data_colheita_to = "",
  page = 1,
  pageSize = 20,
}: CampoFilters = {}) {
  const supabase = createClient();
  let query = supabase
    .from("campos")
    .select("*", { count: "exact" })
    .order("produtor")
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (search)
    query = query.or(
      `produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%`
    );
  if (produtor) query = query.ilike("produtor", `%${produtor}%`);
  if (local_beneficiamento)
    query = query.ilike("local_beneficiamento", `%${local_beneficiamento}%`);
  if (cooperado) query = query.ilike("cooperado", `%${cooperado}%`);
  if (propriedade) query = query.ilike("propriedade", `%${propriedade}%`);
  if (cultivar) query = query.ilike("cultivar", `%${cultivar}%`);
  if (talhao) query = query.ilike("talhao", `%${talhao}%`);
  if (data_plantio_inicio_from)
    query = query.gte("data_plantio_inicio", data_plantio_inicio_from);
  if (data_plantio_inicio_to)
    query = query.lte("data_plantio_inicio", data_plantio_inicio_to);
  if (data_colheita_from)
    query = query.gte("data_colheita", data_colheita_from);
  if (data_colheita_to)
    query = query.lte("data_colheita", data_colheita_to);

  return query;
}

export async function getCampoKpis() {
  const supabase = createClient();
  return supabase.from("campo_kpis").select("*").single();
}

export async function getCampoFilterOptions() {
  const supabase = createClient();
  const [produtores, cultivares, municipios, situacoes] = await Promise.all([
    supabase.from("campos").select("produtor").order("produtor"),
    supabase.from("campos").select("cultivar").order("cultivar"),
    supabase.from("campos").select("municipio").order("municipio"),
    supabase.from("campos").select("situacao").order("situacao"),
  ]);
  return {
    produtores: Array.from(new Set(produtores.data?.map((r) => r.produtor).filter(Boolean) as string[])),
    cultivares: Array.from(new Set(cultivares.data?.map((r) => r.cultivar).filter(Boolean) as string[])),
    municipios: Array.from(new Set(municipios.data?.map((r) => r.municipio).filter(Boolean) as string[])),
    situacoes: Array.from(new Set(situacoes.data?.map((r) => r.situacao).filter(Boolean) as string[])),
  };
}
