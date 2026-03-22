"use client";

import { useEffect, useState, useCallback } from "react";
import {
  getCampoList,
  getCampoKpis,
  type CampoFilters,
} from "@/lib/supabase/queries/campo";
import type { Campo, CampoKpis } from "@/types";

export function useCampo(filters: CampoFilters) {
  const [data, setData] = useState<Campo[]>([]);
  const [count, setCount] = useState(0);
  const [kpis, setKpis] = useState<CampoKpis | null>(null);
  const [loading, setLoading] = useState(true);

  const filterKey = JSON.stringify(filters);

  const load = useCallback(async () => {
    setLoading(true);
    const [list, kpisRes] = await Promise.all([
      getCampoList(filters),
      getCampoKpis(),
    ]);
    setData(list.data ?? []);
    setCount(list.count ?? 0);
    setKpis(kpisRes.data as CampoKpis);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, count, kpis, loading, reload: load };
}
