"use client";

import { useState } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { CampoFiltersBar } from "@/components/campo/CampoFilters";
import { CampoKpisCards } from "@/components/campo/CampoKpis";
import { CampoCharts } from "@/components/campo/CampoCharts";
import { CampoTable } from "@/components/campo/CampoTable";
import { CampoForm } from "@/components/campo/CampoForm";
import { ExportButton } from "@/components/shared/ExportButton";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useCampo } from "@/hooks/useCampo";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import type { Campo } from "@/types";

const INIT = {
  search: "",
  produtor: "",
  local_beneficiamento: "",
  cooperado: "",
  propriedade: "",
  cultivar: "",
  talhao: "",
  data_plantio_inicio_from: "",
  data_plantio_inicio_to: "",
  data_colheita_from: "",
  data_colheita_to: "",
};

export default function CampoPage() {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState(INIT);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(filters.search, 300);

  const { data, count, kpis, options, loading, reload } = useCampo({
    ...filters,
    search: debouncedSearch,
    page,
    pageSize: 20,
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Campo | null>(null);

  function setFilter(key: string, value: string) {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  }

  function clearFilters() {
    setFilters(INIT);
    setPage(1);
  }

  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Campo" />
      <div className="flex-1 p-6 space-y-5">
        <CampoFiltersBar
          filters={filters}
          options={options}
          onChange={setFilter}
          onClear={clearFilters}
        />
        <CampoKpisCards kpis={kpis} />
        {!loading && data.length > 0 && <CampoCharts data={data} />}
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">{count} registros</p>
          <div className="flex gap-2">
            <ExportButton
              getData={() => data as unknown as Record<string, unknown>[]}
              filename="campo"
            />
            {isAdmin && (
              <Button
                size="sm"
                className="bg-green-agro-700 hover:bg-green-agro-900"
                onClick={() => { setEditing(null); setFormOpen(true); }}
              >
                <Plus className="w-4 h-4 mr-1" /> Novo Campo
              </Button>
            )}
          </div>
        </div>
        <CampoTable
          data={data}
          count={count}
          page={page}
          pageSize={20}
          loading={loading}
          isAdmin={isAdmin}
          onPageChange={setPage}
          onEdit={(row) => { setEditing(row); setFormOpen(true); }}
        />
      </div>
      <CampoForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={reload}
        initial={editing}
      />
    </div>
  );
}
