"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Search } from "lucide-react";
import { FilterCombobox } from "@/components/shared/FilterCombobox";

interface FilterOptions {
  safras: string[];
  cultivares: string[];
  produtores: string[];
  locais_beneficiamento: string[];
  ufs: string[];
  statuses: string[];
  tipos_campo: string[];
  tipos_contrato: string[];
}

interface IntegradoFiltersProps {
  filters: {
    search: string;
    safra: string;
    cultivar: string;
    produtor: string;
    local_beneficiamento: string;
    uf: string;
    status_plantio: string;
    tipo_campo: string;
    tipo_contrato: string;
  };
  options: FilterOptions | null;
  onChange: (key: string, value: string) => void;
  onClear: () => void;
}

export function IntegradoFilters({
  filters,
  options,
  onChange,
  onClear,
}: IntegradoFiltersProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-[0_1px_4px_rgba(0,0,0,0.07)] p-4">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar..."
            value={filters.search}
            onChange={(e) => onChange("search", e.target.value)}
            className="pl-8 w-48 h-9 focus-visible:ring-green-500/20 focus-visible:border-green-500"
          />
        </div>

        <FilterCombobox
          placeholder="Safra"
          options={options?.safras ?? []}
          value={filters.safra}
          onChange={(v) => onChange("safra", v)}
        />

        <FilterCombobox
          placeholder="Cultivar"
          options={options?.cultivares ?? []}
          value={filters.cultivar}
          onChange={(v) => onChange("cultivar", v)}
          width="w-44"
        />

        <FilterCombobox
          placeholder="Produtor"
          options={options?.produtores ?? []}
          value={filters.produtor}
          onChange={(v) => onChange("produtor", v)}
          width="w-52"
        />

        <FilterCombobox
          placeholder="Local Beneficiamento"
          options={options?.locais_beneficiamento ?? []}
          value={filters.local_beneficiamento}
          onChange={(v) => onChange("local_beneficiamento", v)}
          width="w-52"
        />

        <FilterCombobox
          placeholder="UF"
          options={options?.ufs ?? []}
          value={filters.uf}
          onChange={(v) => onChange("uf", v)}
          width="w-28"
        />

        <FilterCombobox
          placeholder="Status"
          options={options?.statuses ?? []}
          value={filters.status_plantio}
          onChange={(v) => onChange("status_plantio", v)}
          width="w-40"
        />

        <FilterCombobox
          placeholder="Tipo Campo"
          options={options?.tipos_campo ?? []}
          value={filters.tipo_campo}
          onChange={(v) => onChange("tipo_campo", v)}
          width="w-40"
        />

        <FilterCombobox
          placeholder="Tipo Contrato"
          options={options?.tipos_contrato ?? []}
          value={filters.tipo_contrato}
          onChange={(v) => onChange("tipo_contrato", v)}
          width="w-44"
        />

        <Button variant="ghost" size="sm" onClick={onClear} className="text-gray-500">
          <X className="w-4 h-4 mr-1" /> Limpar Filtros
        </Button>
      </div>
    </div>
  );
}
