import { createClient } from "@/lib/supabase/client";
import type { Integrado } from "@/types";

export interface IntegradoFilters {
  search?: string;
  safra?: string;
  cultivar?: string;
  produtor?: string;
  local_beneficiamento?: string;
  uf?: string;
  status_plantio?: string;
  tipo_campo?: string;
  tipo_contrato?: string;
  page?: number;
  pageSize?: number;
}

export async function getIntegradoList({
  search = "",
  safra = "",
  cultivar = "",
  produtor = "",
  local_beneficiamento = "",
  uf = "",
  status_plantio = "",
  tipo_campo = "",
  tipo_contrato = "",
  page = 1,
  pageSize = 20,
}: IntegradoFilters = {}) {
  const supabase = createClient();
  // Explicit column list avoids fetching unused columns and reduces payload size.
  // Includes all columns needed by the table display and the detail modal.
  const INTEGRADO_COLUMNS = [
    "id", "cadastro_id",
    "cod_fornecedor", "codigo", "codigo_coop", "renasem", "art",
    "nome_produtor", "tipo_contrato", "local_beneficiamento", "safra",
    "inscricao_estadual", "integrado", "propriedade", "municipio", "uf",
    "cod_responsavel", "responsavel", "assistente",
    "cultivar", "obtentor", "tecnologia",
    "area_ha", "meta_ha", "area_plantada_ha", "diferenca",
    "yield_val", "toneladas", "status_plantio", "tipo_campo",
    "produtividade_est_ton", "status_pedido", "nr_pedido", "nr_contrato",
    "cultivar_uf", "pop_recomendada", "pop_plantada",
    "volume_calculado_bag", "volume_bag", "volume_diferenca_bag",
    "tratamento", "valor_total", "valor_ha", "obs",
    "created_at", "updated_at",
  ].join(", ");
  let query = supabase
    .from("integrado")
    .select(INTEGRADO_COLUMNS, { count: "exact" })
    .order("nome_produtor")
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (search)
    query = query.or(
      `nome_produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,local_beneficiamento.ilike.%${search}%`
    );
  if (safra) query = query.eq("safra", safra);
  if (cultivar) query = query.eq("cultivar", cultivar);
  if (produtor) query = query.ilike("nome_produtor", `%${produtor}%`);
  if (local_beneficiamento)
    query = query.ilike("local_beneficiamento", `%${local_beneficiamento}%`);
  if (uf) query = query.eq("uf", uf);
  if (status_plantio) query = query.eq("status_plantio", status_plantio);
  if (tipo_campo) query = query.eq("tipo_campo", tipo_campo);
  if (tipo_contrato) query = query.eq("tipo_contrato", tipo_contrato);

  // Cast to the typed result shape because passing a runtime-built column
  // string to .select() defeats Supabase's generic inference.
  const result = await query;
  return {
    data: (result.data ?? []) as unknown as Integrado[],
    count: result.count,
    error: result.error,
  };
}

export async function getIntegradoKpis(filters: Omit<IntegradoFilters, "page" | "pageSize"> = {}) {
  const {
    search = "",
    safra = "",
    cultivar = "",
    produtor = "",
    local_beneficiamento = "",
    uf = "",
    status_plantio = "",
    tipo_campo = "",
    tipo_contrato = "",
  } = filters;

  const supabase = createClient();

  let query = supabase
    .from("integrado")
    .select("status_plantio, area_ha, volume_bag, valor_total, toneladas");

  if (search) query = query.or(`nome_produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,local_beneficiamento.ilike.%${search}%`);
  if (safra) query = query.eq("safra", safra);
  if (cultivar) query = query.eq("cultivar", cultivar);
  if (produtor) query = query.ilike("nome_produtor", `%${produtor}%`);
  if (local_beneficiamento) query = query.ilike("local_beneficiamento", `%${local_beneficiamento}%`);
  if (uf) query = query.eq("uf", uf);
  if (status_plantio) query = query.eq("status_plantio", status_plantio);
  if (tipo_campo) query = query.eq("tipo_campo", tipo_campo);
  if (tipo_contrato) query = query.eq("tipo_contrato", tipo_contrato);

  const { data, error } = await query;

  if (error || !data) {
    return { data: null, error };
  }

  const kpis = {
    total_contratos: data.length,
    area_total: data.reduce((s, r) => s + (r.area_ha ?? 0), 0),
    cultivando: data.filter((r) => r.status_plantio === "CULTIVANDO").length,
    colhendo: data.filter((r) => r.status_plantio === "COLHENDO").length,
    colhido: data.filter((r) => r.status_plantio === "COLHIDO").length,
    finalizado: data.filter((r) => r.status_plantio === "FINALIZADO").length,
    aguardando: data.filter((r) => r.status_plantio === "AGUARDANDO").length,
    volume_total_bag: data.reduce((s, r) => s + (r.volume_bag ?? 0), 0),
    valor_total: data.reduce((s, r) => s + (r.valor_total ?? 0), 0),
    toneladas_total: data.reduce((s, r) => s + (r.toneladas ?? 0), 0),
  };

  return { data: kpis, error: null };
}

export async function getIntegradoFilterOptions() {
  const supabase = createClient();
  const [safras, cultivares, produtores, locais, ufs, statuses, tipos, contratos] =
    await Promise.all([
      supabase
        .from("integrado")
        .select("safra")
        .not("safra", "is", null)
        .order("safra"),
      supabase
        .from("integrado")
        .select("cultivar")
        .not("cultivar", "is", null)
        .order("cultivar"),
      supabase
        .from("integrado")
        .select("nome_produtor")
        .not("nome_produtor", "is", null)
        .order("nome_produtor"),
      supabase
        .from("integrado")
        .select("local_beneficiamento")
        .not("local_beneficiamento", "is", null)
        .order("local_beneficiamento"),
      supabase
        .from("integrado")
        .select("uf")
        .not("uf", "is", null)
        .order("uf"),
      supabase
        .from("integrado")
        .select("status_plantio")
        .not("status_plantio", "is", null)
        .order("status_plantio"),
      supabase
        .from("integrado")
        .select("tipo_campo")
        .not("tipo_campo", "is", null)
        .order("tipo_campo"),
      supabase
        .from("integrado")
        .select("tipo_contrato")
        .not("tipo_contrato", "is", null)
        .order("tipo_contrato"),
    ]);

  return {
    safras: Array.from(
      new Set(safras.data?.map((r) => r.safra).filter(Boolean) as string[])
    ),
    cultivares: Array.from(
      new Set(
        cultivares.data?.map((r) => r.cultivar).filter(Boolean) as string[]
      )
    ),
    produtores: Array.from(
      new Set(
        produtores.data
          ?.map((r) => r.nome_produtor)
          .filter(Boolean) as string[]
      )
    ),
    locais_beneficiamento: Array.from(
      new Set(
        locais.data
          ?.map((r) => r.local_beneficiamento)
          .filter(Boolean) as string[]
      )
    ),
    ufs: Array.from(
      new Set(ufs.data?.map((r) => r.uf).filter(Boolean) as string[])
    ),
    statuses: Array.from(
      new Set(
        statuses.data?.map((r) => r.status_plantio).filter(Boolean) as string[]
      )
    ),
    tipos_campo: Array.from(
      new Set(
        tipos.data?.map((r) => r.tipo_campo).filter(Boolean) as string[]
      )
    ),
    tipos_contrato: Array.from(
      new Set(
        contratos.data?.map((r) => r.tipo_contrato).filter(Boolean) as string[]
      )
    ),
  };
}

export async function getIntegradoUfStats(
  filters: Omit<IntegradoFilters, "page" | "pageSize"> = {}
): Promise<{ uf: string; area: number }[]> {
  const {
    search = "", safra = "", cultivar = "", produtor = "",
    local_beneficiamento = "", uf = "", status_plantio = "",
    tipo_campo = "", tipo_contrato = "",
  } = filters;
  const supabase = createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query: any = supabase.from("integrado").select("uf, area_ha");
  if (search) query = query.or(`nome_produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,local_beneficiamento.ilike.%${search}%`);
  if (safra) query = query.eq("safra", safra);
  if (cultivar) query = query.eq("cultivar", cultivar);
  if (produtor) query = query.ilike("nome_produtor", `%${produtor}%`);
  if (local_beneficiamento) query = query.ilike("local_beneficiamento", `%${local_beneficiamento}%`);
  if (uf) query = query.eq("uf", uf);
  if (status_plantio) query = query.eq("status_plantio", status_plantio);
  if (tipo_campo) query = query.eq("tipo_campo", tipo_campo);
  if (tipo_contrato) query = query.eq("tipo_contrato", tipo_contrato);
  const { data } = await query;
  if (!data) return [];
  const agg: Record<string, number> = {};
  for (const r of data) {
    const k = r.uf ?? "N/I";
    agg[k] = (agg[k] ?? 0) + (r.area_ha ?? 0);
  }
  return Object.entries(agg)
    .map(([u, area]) => ({ uf: u, area }))
    .sort((a, b) => b.area - a.area)
    .slice(0, 10);
}

export async function getIntegradoCultivarStats(
  filters: Omit<IntegradoFilters, "page" | "pageSize"> = {}
): Promise<{ cultivar: string; volume: number }[]> {
  const {
    search = "", safra = "", cultivar = "", produtor = "",
    local_beneficiamento = "", uf = "", status_plantio = "",
    tipo_campo = "", tipo_contrato = "",
  } = filters;
  const supabase = createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query: any = supabase.from("integrado").select("cultivar, volume_bag");
  if (search) query = query.or(`nome_produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,local_beneficiamento.ilike.%${search}%`);
  if (safra) query = query.eq("safra", safra);
  if (cultivar) query = query.eq("cultivar", cultivar);
  if (produtor) query = query.ilike("nome_produtor", `%${produtor}%`);
  if (local_beneficiamento) query = query.ilike("local_beneficiamento", `%${local_beneficiamento}%`);
  if (uf) query = query.eq("uf", uf);
  if (status_plantio) query = query.eq("status_plantio", status_plantio);
  if (tipo_campo) query = query.eq("tipo_campo", tipo_campo);
  if (tipo_contrato) query = query.eq("tipo_contrato", tipo_contrato);
  const { data } = await query;
  if (!data) return [];
  const agg: Record<string, number> = {};
  for (const r of data) {
    const k = r.cultivar ?? "N/I";
    agg[k] = (agg[k] ?? 0) + (r.volume_bag ?? 0);
  }
  return Object.entries(agg)
    .map(([cult, volume]) => ({ cultivar: cult, volume }))
    .sort((a, b) => b.volume - a.volume)
    .slice(0, 8);
}

export async function getIntegradoProdutorStats(
  filters: Omit<IntegradoFilters, "page" | "pageSize"> = {}
): Promise<{ name: string; value: number }[]> {
  const {
    search = "",
    safra = "",
    cultivar = "",
    produtor = "",
    local_beneficiamento = "",
    uf = "",
    status_plantio = "",
    tipo_campo = "",
    tipo_contrato = "",
  } = filters;

  const supabase = createClient();
  let query = supabase.from("integrado").select("nome_produtor");

  if (search)
    query = query.or(
      `nome_produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,local_beneficiamento.ilike.%${search}%`
    );
  if (safra) query = query.eq("safra", safra);
  if (cultivar) query = query.eq("cultivar", cultivar);
  if (produtor) query = query.ilike("nome_produtor", `%${produtor}%`);
  if (local_beneficiamento) query = query.ilike("local_beneficiamento", `%${local_beneficiamento}%`);
  if (uf) query = query.eq("uf", uf);
  if (status_plantio) query = query.eq("status_plantio", status_plantio);
  if (tipo_campo) query = query.eq("tipo_campo", tipo_campo);
  if (tipo_contrato) query = query.eq("tipo_contrato", tipo_contrato);

  const { data } = await query;
  if (!data) return [];

  const counts: Record<string, number> = {};
  for (const r of data) {
    const k = r.nome_produtor ?? "N/I";
    counts[k] = (counts[k] ?? 0) + 1;
  }
  return Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);
}

export async function getIntegradoExport(
  filters: Omit<IntegradoFilters, "page" | "pageSize"> = {}
): Promise<Record<string, unknown>[]> {
  const {
    search = "", safra = "", cultivar = "", produtor = "",
    local_beneficiamento = "", uf = "", status_plantio = "",
    tipo_campo = "", tipo_contrato = "",
  } = filters;
  const supabase = createClient();
  let query = supabase.from("integrado").select("*").order("nome_produtor");
  if (search) query = query.or(`nome_produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,local_beneficiamento.ilike.%${search}%`);
  if (safra) query = query.eq("safra", safra);
  if (cultivar) query = query.eq("cultivar", cultivar);
  if (produtor) query = query.ilike("nome_produtor", `%${produtor}%`);
  if (local_beneficiamento) query = query.ilike("local_beneficiamento", `%${local_beneficiamento}%`);
  if (uf) query = query.eq("uf", uf);
  if (status_plantio) query = query.eq("status_plantio", status_plantio);
  if (tipo_campo) query = query.eq("tipo_campo", tipo_campo);
  if (tipo_contrato) query = query.eq("tipo_contrato", tipo_contrato);
  const { data } = await query;
  return (data ?? []) as unknown as Record<string, unknown>[];
}

export async function getIntegradoToneladasStats(
  filters: Omit<IntegradoFilters, "page" | "pageSize"> = {}
): Promise<{ cultivar: string; toneladas: number }[]> {
  const {
    search = "", safra = "", cultivar = "", produtor = "",
    local_beneficiamento = "", uf = "", status_plantio = "",
    tipo_campo = "", tipo_contrato = "",
  } = filters;
  const supabase = createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query: any = supabase.from("integrado").select("cultivar, toneladas");
  if (search) query = query.or(`nome_produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,local_beneficiamento.ilike.%${search}%`);
  if (safra) query = query.eq("safra", safra);
  if (cultivar) query = query.eq("cultivar", cultivar);
  if (produtor) query = query.ilike("nome_produtor", `%${produtor}%`);
  if (local_beneficiamento) query = query.ilike("local_beneficiamento", `%${local_beneficiamento}%`);
  if (uf) query = query.eq("uf", uf);
  if (status_plantio) query = query.eq("status_plantio", status_plantio);
  if (tipo_campo) query = query.eq("tipo_campo", tipo_campo);
  if (tipo_contrato) query = query.eq("tipo_contrato", tipo_contrato);
  const { data } = await query;
  if (!data) return [];
  const agg: Record<string, number> = {};
  for (const r of data) {
    if (r.toneladas == null) continue;
    const k = r.cultivar ?? "N/I";
    agg[k] = (agg[k] ?? 0) + r.toneladas;
  }
  return Object.entries(agg)
    .map(([cult, toneladas]) => ({ cultivar: cult, toneladas }))
    .sort((a, b) => b.toneladas - a.toneladas)
    .slice(0, 8);
}
