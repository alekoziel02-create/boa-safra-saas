"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  getCampoList,
  getCampoKpis,
  getCampoFilterOptions,
  getCampoProdutorStats,
  getCampoMunicipioStats,
  getCampoVolumeStats,
  type CampoFilters,
} from "@/lib/supabase/queries/campo";
import { createClient } from "@/lib/supabase/client";
import type { Campo, CampoKpis } from "@/types";

// NOTE: For Realtime to work, enable Replication for the `campos` table in
// Supabase Dashboard → Database → Replication → Tables.

type CampoFilterOptions = Awaited<ReturnType<typeof getCampoFilterOptions>>;

export function useCampo(filters: CampoFilters) {
  const [data, setData] = useState<Campo[]>([]);
  const [count, setCount] = useState(0);
  const [kpis, setKpis] = useState<CampoKpis | null>(null);
  const [options, setOptions] = useState<CampoFilterOptions | null>(null);
  const [produtorStats, setProdutorStats] = useState<{ name: string; value: number }[]>([]);
  const [municipioStats, setMunicipioStats] = useState<{ municipio: string; area: number }[]>([]);
  const [volumeStats, setVolumeStats] = useState<{ cultivar: string; volume: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const filterKey = JSON.stringify(filters);

  // Fetch list + KPIs only — options are NOT included so they are not
  // re-fetched on every filter change.
  const loadData = useCallback(async () => {
    setLoading(true);
    const [list, kpisRes, prodStats, munStats, volStats] = await Promise.all([
      getCampoList(filters),
      getCampoKpis(filters),
      getCampoProdutorStats(filters),
      getCampoMunicipioStats(filters),
      getCampoVolumeStats(filters),
    ]);
    setData(list.data ?? []);
    setCount(list.count ?? 0);
    setKpis(kpisRes.data as CampoKpis);
    setProdutorStats(prodStats);
    setMunicipioStats(munStats);
    setVolumeStats(volStats);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  // Fetch filter options once on mount (and after an explicit refresh).
  const loadOptions = useCallback(async () => {
    const opts = await getCampoFilterOptions();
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
      .channel("campos-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "campos" },
        () => loadDataRef.current()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // reload: refreshes list + KPIs only (options rarely change after save).
  return { data, count, kpis, options, produtorStats, municipioStats, volumeStats, loading, reload: loadData, reloadOptions: loadOptions };
}
