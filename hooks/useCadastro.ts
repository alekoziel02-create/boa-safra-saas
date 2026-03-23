"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { getCadastroList } from "@/lib/supabase/queries/cadastro";
import { createClient } from "@/lib/supabase/client";
import type { Cadastro } from "@/types";

// NOTE: For Realtime to work, enable Replication for the `cadastro` table in
// Supabase Dashboard → Database → Replication → Tables.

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

  // Use a ref so the Realtime callback always calls the latest load
  // without re-creating the subscription on every search/page change.
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("cadastro-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "cadastro" },
        () => loadRef.current()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { data, count, loading, error, reload: load };
}
