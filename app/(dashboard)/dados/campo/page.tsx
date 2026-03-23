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
import { getCampoExport } from "@/lib/supabase/queries/campo";
import type { Campo } from "@/types";

const INIT = {
  search: "",
  codigo_campo: "",
  produtor: "",
  cooperado: "",
  cultivar: "",
  uf: "",
  municipio: "",
  talhao: "",
};

export default function CampoPage() {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState(INIT);
  const [page, setPage] = useState(1);

  // Debounce the filters object so rapid combobox changes only fire one query.
  const debouncedFilters = useDebounce(filters, 300);

  const { data, count, kpis, options, produtorStats, municipioStats, volumeStats, loading, reload } = useCampo({
    ...debouncedFilters,
    page,
    pageSize: 20,
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Campo | null>(null);
  const [formKey, setFormKey] = useState(0);

  function openForm(row: Campo | null) {
    setEditing(row);
    setFormKey((k) => k + 1);
    setFormOpen(true);
  }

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
        {!loading && count > 0 && <CampoCharts produtorStats={produtorStats} municipioStats={municipioStats} volumeStats={volumeStats} />}
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">{count} registros</p>
          <div className="flex gap-2">
            <ExportButton
              getData={() => getCampoExport(debouncedFilters)}
              filename="campo"
            />
            {isAdmin && (
              <Button
                size="sm"
                className="bg-green-agro-700 hover:bg-green-agro-900"
                onClick={() => openForm(null)}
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
          onEdit={(row) => openForm(row)}
        />
      </div>
      <CampoForm
        key={formKey}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={reload}
        initial={editing}
      />
    </div>
  );
}
