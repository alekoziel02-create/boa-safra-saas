import { createClient } from "@/lib/supabase/client";

export interface CampoFilters {
  search?: string;
  produtor?: string;
  local_beneficiamento?: string;
  cooperado?: string;
  propriedade?: string;
  cultivar?: string;
  talhao?: string;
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

  return query;
}

export async function getCampoKpis() {
  const supabase = createClient();
  return supabase.from("campo_kpis").select("*").single();
}
