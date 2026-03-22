"use client";

import { useEffect, useState, useCallback } from "react";
import { getCadastroList } from "@/lib/supabase/queries/cadastro";
import type { Cadastro } from "@/types";

export function useCadastro(
  search = "",
  page = 1,
  pageSize = 20
) {
  const [data, setData] = useState<Cadastro[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const {
      data: rows,
      count: total,
      error: err,
    } = await getCadastroList(search, page, pageSize);
    if (err) {
      setError(err.message);
    } else {
      setData(rows ?? []);
      setCount(total ?? 0);
    }
    setLoading(false);
  }, [search, page, pageSize]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, count, loading, error, reload: load };
}
