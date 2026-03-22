"use client";

import { useEffect, useState, useCallback } from "react";
import {
  getIntegradoList,
  getIntegradoKpis,
  getIntegradoFilterOptions,
  type IntegradoFilters,
} from "@/lib/supabase/queries/integrado";
import type { Integrado, IntegradoKpis } from "@/types";

type FilterOptions = Awaited<ReturnType<typeof getIntegradoFilterOptions>>;

export function useIntegrado(filters: IntegradoFilters) {
  const [data, setData] = useState<Integrado[]>([]);
  const [count, setCount] = useState(0);
  const [kpis, setKpis] = useState<IntegradoKpis | null>(null);
  const [options, setOptions] = useState<FilterOptions | null>(null);
  const [loading, setLoading] = useState(true);

  const filterKey = JSON.stringify(filters);

  const load = useCallback(async () => {
    setLoading(true);
    const [list, kpisRes, opts] = await Promise.all([
      getIntegradoList(filters),
      getIntegradoKpis(),
      getIntegradoFilterOptions(),
    ]);
    setData(list.data ?? []);
    setCount(list.count ?? 0);
    setKpis(kpisRes.data as IntegradoKpis);
    setOptions(opts);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, count, kpis, options, loading, reload: load };
}
