"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  getIntegradoList,
  getIntegradoKpis,
  getIntegradoFilterOptions,
  getIntegradoProdutorStats,
  getIntegradoUfStats,
  getIntegradoCultivarStats,
  getIntegradoToneladasStats,
  type IntegradoFilters,
} from "@/lib/supabase/queries/integrado";
import { createClient } from "@/lib/supabase/client";
import type { Integrado, IntegradoKpis } from "@/types";

// NOTE: For Realtime to work, enable Replication for the `integrado` table in
// Supabase Dashboard → Database → Replication → Tables.

type FilterOptions = Awaited<ReturnType<typeof getIntegradoFilterOptions>>;

export function useIntegrado(filters: IntegradoFilters) {
  const [data, setData] = useState<Integrado[]>([]);
  const [count, setCount] = useState(0);
  const [kpis, setKpis] = useState<IntegradoKpis | null>(null);
  const [options, setOptions] = useState<FilterOptions | null>(null);
  const [produtorStats, setProdutorStats] = useState<{ name: string; value: number }[]>([]);
  const [ufStats, setUfStats] = useState<{ uf: string; area: number }[]>([]);
  const [cultivarStats, setCultivarStats] = useState<{ cultivar: string; volume: number }[]>([]);
  const [toneladasStats, setToneladasStats] = useState<{ cultivar: string; toneladas: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const filterKey = JSON.stringify(filters);

  // Fetch list + KPIs only — options are NOT included so they are not
  // re-fetched on every filter change.
  const loadData = useCallback(async () => {
    setLoading(true);
    const { page: _page, pageSize: _pageSize, ...kpiFilters } = filters;
    const [list, kpisRes, prodStats, ufSt, cultivarSt, toneladasSt] = await Promise.all([
      getIntegradoList(filters),
      getIntegradoKpis(kpiFilters),
      getIntegradoProdutorStats(kpiFilters),
      getIntegradoUfStats(kpiFilters),
      getIntegradoCultivarStats(kpiFilters),
      getIntegradoToneladasStats(kpiFilters),
    ]);
    setData(list.data ?? []);
    setCount(list.count ?? 0);
    setKpis(kpisRes.data as IntegradoKpis);
    setProdutorStats(prodStats);
    setUfStats(ufSt);
    setCultivarStats(cultivarSt);
    setToneladasStats(toneladasSt);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  // Fetch filter options once on mount (and after an explicit refresh).
  const loadOptions = useCallback(async () => {
    const opts = await getIntegradoFilterOptions();
    setOptions(opts);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Options load once on mount only.
  useEffect(() => {
    loadOptions();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Use a ref so the Realtime callback always calls the latest loadData
  // without re-creating the subscription on every filter change.
  const loadDataRef = useRef(loadData);
  useEffect(() => {
    loadDataRef.current = loadData;
  }, [loadData]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("integrado-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "integrado" },
        () => loadDataRef.current()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // reload: refreshes list + KPIs only (options rarely change after save).
  // Callers can also call loadOptions() if they know a new distinct value was added.
  return { data, count, kpis, options, produtorStats, ufStats, cultivarStats, toneladasStats, loading, reload: loadData, reloadOptions: loadOptions };
}
