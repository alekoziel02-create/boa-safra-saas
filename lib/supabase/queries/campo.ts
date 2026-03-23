import { createClient } from "@/lib/supabase/client";
import type { Campo } from "@/types";

export interface CampoFilters {
  search?: string;
  codigo_campo?: string;
  produtor?: string;
  cooperado?: string;
  cultivar?: string;
  uf?: string;
  municipio?: string;
  talhao?: string;
  page?: number;
  pageSize?: number;
}

export async function getCampoList({
  search = "",
  codigo_campo = "",
  produtor = "",
  cooperado = "",
  cultivar = "",
  uf = "",
  municipio = "",
  talhao = "",
  page = 1,
  pageSize = 20,
}: CampoFilters = {}) {
  const supabase = createClient();
  // Explicit column list avoids fetching unused columns and reduces payload size.
  // Includes all columns needed by the table display and the detail modal.
  const CAMPO_COLUMNS = [
    "id", "integrado_id",
    "codigo_coop", "codigo_campo", "renasem",
    "produtor", "local_beneficiamento", "safra", "cooperado", "cpf_cnpj",
    "propriedade", "inscricao_estadual", "talhao", "irrigacao",
    "municipio", "uf", "responsavel", "assistente",
    "cultivar", "obtentor", "tecnologia", "cat_base", "cat_inscricao",
    "area_ha", "estande", "cultura_anterior",
    "produtividade_sc60kg", "volume_kg", "ciclo",
    "data_base", "data_plantio_inicio", "data_plantio_fim",
    "mes", "semana_plantio", "latitude", "longitude",
    "prazo_inscricao", "prev_florescimento", "prev_enchimento",
    "estadio_fenologico", "prev_colheita", "prev_semana_colheita",
    "situacao", "data_colheita", "area_colhida", "area_descartada",
    "nota", "motivo",
    "created_at", "updated_at",
  ].join(", ");
  let query = supabase
    .from("campos")
    .select(CAMPO_COLUMNS, { count: "exact" })
    .order("produtor")
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (search)
    query = query.or(
      `produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,cooperado.ilike.%${search}%,talhao.ilike.%${search}%`
    );
  if (codigo_campo) query = query.ilike("codigo_campo", `%${codigo_campo}%`);
  if (produtor) query = query.ilike("produtor", `%${produtor}%`);
  if (cooperado) query = query.ilike("cooperado", `%${cooperado}%`);
  if (cultivar) query = query.ilike("cultivar", `%${cultivar}%`);
  if (uf) query = query.ilike("uf", `%${uf}%`);
  if (municipio) query = query.ilike("municipio", `%${municipio}%`);
  if (talhao) query = query.ilike("talhao", `%${talhao}%`);

  // Cast to the typed result shape because passing a runtime-built column
  // string to .select() defeats Supabase's generic inference.
  const result = await query;
  return {
    data: (result.data ?? []) as unknown as Campo[],
    count: result.count,
    error: result.error,
  };
}

export async function getCampoKpis(filters: CampoFilters = {}) {
  const supabase = createClient();
  const {
    search = "",
    codigo_campo = "",
    produtor = "",
    cooperado = "",
    cultivar = "",
    uf = "",
    municipio = "",
    talhao = "",
  } = filters;

  let query = supabase
    .from("campos")
    .select("id, area_ha, area_colhida, volume_kg, produtividade_sc60kg, situacao");

  if (search)
    query = query.or(
      `produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,cooperado.ilike.%${search}%,talhao.ilike.%${search}%`
    );
  if (codigo_campo) query = query.ilike("codigo_campo", `%${codigo_campo}%`);
  if (produtor) query = query.ilike("produtor", `%${produtor}%`);
  if (cooperado) query = query.ilike("cooperado", `%${cooperado}%`);
  if (cultivar) query = query.ilike("cultivar", `%${cultivar}%`);
  if (uf) query = query.ilike("uf", `%${uf}%`);
  if (municipio) query = query.ilike("municipio", `%${municipio}%`);
  if (talhao) query = query.ilike("talhao", `%${talhao}%`);

  const { data, error } = await query;
  if (error || !data) {
    return {
      data: {
        total_campos: 0,
        area_total: 0,
        area_colhida: 0,
        volume_total_kg: 0,
        produtividade_media: 0,
      },
      error,
    };
  }

  const total_campos = data.length;
  const area_total = data.reduce((sum, r) => sum + (r.area_ha ?? 0), 0);
  const area_colhida = data.reduce((sum, r) => sum + (r.area_colhida ?? 0), 0);
  const volume_total_kg = data.reduce((sum, r) => sum + (r.volume_kg ?? 0), 0);
  const withProd = data.filter((r) => r.produtividade_sc60kg != null);
  const produtividade_media =
    withProd.length > 0
      ? withProd.reduce((sum, r) => sum + (r.produtividade_sc60kg ?? 0), 0) /
        withProd.length
      : 0;

  return {
    data: {
      total_campos,
      area_total,
      area_colhida,
      volume_total_kg,
      produtividade_media,
    },
    error: null,
  };
}

export async function getCampoFilterOptions() {
  const supabase = createClient();
  const [campos, produtores, cooperados, cultivares, ufs, municipios, talhoes] =
    await Promise.all([
      supabase
        .from("campos")
        .select("codigo_campo")
        .not("codigo_campo", "is", null),
      supabase
        .from("campos")
        .select("produtor")
        .not("produtor", "is", null),
      supabase
        .from("campos")
        .select("cooperado")
        .not("cooperado", "is", null),
      supabase
        .from("campos")
        .select("cultivar")
        .not("cultivar", "is", null),
      supabase
        .from("campos")
        .select("uf")
        .not("uf", "is", null),
      supabase
        .from("campos")
        .select("municipio")
        .not("municipio", "is", null),
      supabase
        .from("campos")
        .select("talhao")
        .not("talhao", "is", null),
    ]);

  function distinct(arr: string[]): string[] {
    return Array.from(new Set(arr.filter(Boolean))).sort();
  }

  return {
    campos: distinct(
      campos.data?.map((r) => r.codigo_campo).filter(Boolean) as string[]
    ),
    produtores: distinct(
      produtores.data?.map((r) => r.produtor).filter(Boolean) as string[]
    ),
    cooperados: distinct(
      cooperados.data?.map((r) => r.cooperado).filter(Boolean) as string[]
    ),
    cultivares: distinct(
      cultivares.data?.map((r) => r.cultivar).filter(Boolean) as string[]
    ),
    ufs: distinct(
      ufs.data?.map((r) => r.uf).filter(Boolean) as string[]
    ),
    municipios: distinct(
      municipios.data?.map((r) => r.municipio).filter(Boolean) as string[]
    ),
    talhoes: distinct(
      talhoes.data?.map((r) => r.talhao).filter(Boolean) as string[]
    ),
  };
}

export async function getCampoProdutorStats(
  filters: CampoFilters = {}
): Promise<{ name: string; value: number }[]> {
  const {
    search = "",
    codigo_campo = "",
    produtor = "",
    cooperado = "",
    cultivar = "",
    uf = "",
    municipio = "",
    talhao = "",
  } = filters;

  const supabase = createClient();
  let query = supabase.from("campos").select("produtor");

  if (search)
    query = query.or(
      `produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,cooperado.ilike.%${search}%,talhao.ilike.%${search}%`
    );
  if (codigo_campo) query = query.ilike("codigo_campo", `%${codigo_campo}%`);
  if (produtor) query = query.ilike("produtor", `%${produtor}%`);
  if (cooperado) query = query.ilike("cooperado", `%${cooperado}%`);
  if (cultivar) query = query.ilike("cultivar", `%${cultivar}%`);
  if (uf) query = query.ilike("uf", `%${uf}%`);
  if (municipio) query = query.ilike("municipio", `%${municipio}%`);
  if (talhao) query = query.ilike("talhao", `%${talhao}%`);

  const { data } = await query;
  if (!data) return [];

  const counts: Record<string, number> = {};
  for (const r of data) {
    const k = r.produtor ?? "N/I";
    counts[k] = (counts[k] ?? 0) + 1;
  }
  return Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);
}

export async function getCampoMunicipioStats(
  filters: CampoFilters = {}
): Promise<{ municipio: string; area: number }[]> {
  const {
    search = "", codigo_campo = "", produtor = "", cooperado = "",
    cultivar = "", uf = "", municipio = "", talhao = "",
  } = filters;
  const supabase = createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query: any = supabase.from("campos").select("municipio, area_ha");
  if (search) query = query.or(`produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,cooperado.ilike.%${search}%,talhao.ilike.%${search}%`);
  if (codigo_campo) query = query.ilike("codigo_campo", `%${codigo_campo}%`);
  if (produtor) query = query.ilike("produtor", `%${produtor}%`);
  if (cooperado) query = query.ilike("cooperado", `%${cooperado}%`);
  if (cultivar) query = query.ilike("cultivar", `%${cultivar}%`);
  if (uf) query = query.ilike("uf", `%${uf}%`);
  if (municipio) query = query.ilike("municipio", `%${municipio}%`);
  if (talhao) query = query.ilike("talhao", `%${talhao}%`);
  const { data } = await query;
  if (!data) return [];
  const agg: Record<string, number> = {};
  for (const r of data) {
    const k = r.municipio ?? "N/I";
    agg[k] = (agg[k] ?? 0) + (r.area_ha ?? 0);
  }
  return Object.entries(agg)
    .map(([mun, area]) => ({ municipio: mun.slice(0, 12), area }))
    .sort((a, b) => b.area - a.area)
    .slice(0, 8);
}

export async function getCampoCultivarStats(
  filters: CampoFilters = {}
): Promise<{ cultivar: string; prod: number }[]> {
  const {
    search = "", codigo_campo = "", produtor = "", cooperado = "",
    cultivar = "", uf = "", municipio = "", talhao = "",
  } = filters;
  const supabase = createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query: any = supabase.from("campos").select("cultivar, produtividade_sc60kg");
  if (search) query = query.or(`produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,cooperado.ilike.%${search}%,talhao.ilike.%${search}%`);
  if (codigo_campo) query = query.ilike("codigo_campo", `%${codigo_campo}%`);
  if (produtor) query = query.ilike("produtor", `%${produtor}%`);
  if (cooperado) query = query.ilike("cooperado", `%${cooperado}%`);
  if (cultivar) query = query.ilike("cultivar", `%${cultivar}%`);
  if (uf) query = query.ilike("uf", `%${uf}%`);
  if (municipio) query = query.ilike("municipio", `%${municipio}%`);
  if (talhao) query = query.ilike("talhao", `%${talhao}%`);
  const { data } = await query;
  if (!data) return [];
  // Count records per cultivar and sum produtividade
  const aggCount: Record<string, number> = {};
  const aggProd: Record<string, number[]> = {};
  for (const r of data) {
    const k = r.cultivar ?? "N/I";
    aggCount[k] = (aggCount[k] ?? 0) + 1;
    if (r.produtividade_sc60kg != null) {
      aggProd[k] = [...(aggProd[k] ?? []), r.produtividade_sc60kg];
    }
  }
  // Use productivity average when available, otherwise use count as metric
  const hasProd = Object.values(aggProd).some((v) => v.some((x) => x > 0));
  return Object.entries(aggCount)
    .map(([cult]) => ({
      cultivar: cult,
      prod: hasProd
        ? (aggProd[cult] ?? []).reduce((a, b) => a + b, 0) / Math.max(aggProd[cult]?.length ?? 1, 1)
        : aggCount[cult],
    }))
    .sort((a, b) => b.prod - a.prod)
    .slice(0, 8);
}

export async function getCampoVolumeStats(
  filters: CampoFilters = {}
): Promise<{ cultivar: string; volume: number }[]> {
  const {
    search = "", codigo_campo = "", produtor = "", cooperado = "",
    cultivar = "", uf = "", municipio = "", talhao = "",
  } = filters;
  const supabase = createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query: any = supabase.from("campos").select("cultivar, volume_kg");
  if (search) query = query.or(`produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,cooperado.ilike.%${search}%,talhao.ilike.%${search}%`);
  if (codigo_campo) query = query.ilike("codigo_campo", `%${codigo_campo}%`);
  if (produtor) query = query.ilike("produtor", `%${produtor}%`);
  if (cooperado) query = query.ilike("cooperado", `%${cooperado}%`);
  if (cultivar) query = query.ilike("cultivar", `%${cultivar}%`);
  if (uf) query = query.ilike("uf", `%${uf}%`);
  if (municipio) query = query.ilike("municipio", `%${municipio}%`);
  if (talhao) query = query.ilike("talhao", `%${talhao}%`);
  const { data } = await query;
  if (!data) return [];
  const agg: Record<string, number> = {};
  for (const r of data) {
    if (r.volume_kg == null) continue;
    const k = r.cultivar ?? "N/I";
    agg[k] = (agg[k] ?? 0) + r.volume_kg;
  }
  return Object.entries(agg)
    .map(([cult, volume]) => ({ cultivar: cult, volume }))
    .sort((a, b) => b.volume - a.volume)
    .slice(0, 8);
}

export async function getCampoExport(
  filters: CampoFilters = {}
): Promise<Record<string, unknown>[]> {
  const {
    search = "", codigo_campo = "", produtor = "", cooperado = "",
    cultivar = "", uf = "", municipio = "", talhao = "",
  } = filters;
  const supabase = createClient();
  let query = supabase.from("campos").select("*").order("produtor");
  if (search) query = query.or(`produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%,cooperado.ilike.%${search}%,talhao.ilike.%${search}%`);
  if (codigo_campo) query = query.ilike("codigo_campo", `%${codigo_campo}%`);
  if (produtor) query = query.ilike("produtor", `%${produtor}%`);
  if (cooperado) query = query.ilike("cooperado", `%${cooperado}%`);
  if (cultivar) query = query.ilike("cultivar", `%${cultivar}%`);
  if (uf) query = query.ilike("uf", `%${uf}%`);
  if (municipio) query = query.ilike("municipio", `%${municipio}%`);
  if (talhao) query = query.ilike("talhao", `%${talhao}%`);
  const { data } = await query;
  return (data ?? []) as unknown as Record<string, unknown>[];
}
