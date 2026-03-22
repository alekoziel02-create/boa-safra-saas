"use client";

import { useState } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { IntegradoFilters } from "@/components/integrado/IntegradoFilters";
import { IntegradoKpis } from "@/components/integrado/IntegradoKpis";
import { IntegradoCharts } from "@/components/integrado/IntegradoCharts";
import { IntegradoTable } from "@/components/integrado/IntegradoTable";
import { IntegradoForm } from "@/components/integrado/IntegradoForm";
import { ExportButton } from "@/components/shared/ExportButton";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useIntegrado } from "@/hooks/useIntegrado";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import type { Integrado } from "@/types";

const INITIAL_FILTERS = {
  search: "",
  safra: "",
  uf: "",
  municipio: "",
  responsavel: "",
  cultivar: "",
  status_plantio: "",
  tipo_campo: "",
  tipo_contrato: "",
};

export default function IntegradoPage() {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(filters.search, 300);

  const { data, count, kpis, options, loading, reload } = useIntegrado({
    ...filters,
    search: debouncedSearch,
    page,
    pageSize: 20,
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Integrado | null>(null);

  function setFilter(key: string, value: string) {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  }

  function clearFilters() {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  }

  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Integrado" />

      <div className="flex-1 p-6 space-y-5">
        <IntegradoFilters
          filters={filters}
          options={options}
          onChange={setFilter}
          onClear={clearFilters}
        />

        <IntegradoKpis kpis={kpis} />

        {!loading && data.length > 0 && <IntegradoCharts data={data} />}

        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">{count} registros</p>
          <div className="flex gap-2">
            <ExportButton
              getData={() => data as unknown as Record<string, unknown>[]}
              filename="integrado"
            />
            {isAdmin && (
              <Button
                size="sm"
                className="bg-green-agro-700 hover:bg-green-agro-900"
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="w-4 h-4 mr-1" /> Novo Integrado
              </Button>
            )}
          </div>
        </div>

        <IntegradoTable
          data={data}
          count={count}
          page={page}
          pageSize={20}
          loading={loading}
          isAdmin={isAdmin}
          onPageChange={setPage}
          onEdit={(row) => {
            setEditing(row);
            setFormOpen(true);
          }}
        />
      </div>

      <IntegradoForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={reload}
        initial={editing}
      />
    </div>
  );
}
