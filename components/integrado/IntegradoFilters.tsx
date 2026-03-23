"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import { FilterCombobox } from "@/components/shared/FilterCombobox";

interface FilterOptions {
  safras: string[];
  ufs: string[];
  statuses: string[];
  tiposCampo: string[];
  tiposContrato: string[];
}

interface IntegradoFiltersProps {
  filters: {
    search: string;
    safra: string;
    uf: string;
    municipio: string;
    responsavel: string;
    cultivar: string;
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
    <div className="bg-white rounded-xl border p-4">
      <div className="flex items-center gap-2 flex-wrap">
        {/* Text search */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Buscar produtor, cultivar..."
            value={filters.search}
            onChange={(e) => onChange("search", e.target.value)}
            className="pl-9 w-56 text-sm"
          />
        </div>

        <FilterCombobox
          placeholder="Safra"
          options={options?.safras ?? []}
          value={filters.safra}
          onChange={(v) => onChange("safra", v)}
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
          options={options?.tiposCampo ?? []}
          value={filters.tipo_campo}
          onChange={(v) => onChange("tipo_campo", v)}
          width="w-40"
        />

        <FilterCombobox
          placeholder="Tipo Contrato"
          options={options?.tiposContrato ?? []}
          value={filters.tipo_contrato}
          onChange={(v) => onChange("tipo_contrato", v)}
          width="w-44"
        />

        <Input
          placeholder="Município"
          value={filters.municipio}
          onChange={(e) => onChange("municipio", e.target.value)}
          className="w-36 text-sm"
        />
        <Input
          placeholder="Responsável"
          value={filters.responsavel}
          onChange={(e) => onChange("responsavel", e.target.value)}
          className="w-36 text-sm"
        />
        <Input
          placeholder="Cultivar"
          value={filters.cultivar}
          onChange={(e) => onChange("cultivar", e.target.value)}
          className="w-36 text-sm"
        />

        <Button variant="ghost" size="sm" onClick={onClear} className="text-gray-500">
          <X className="w-4 h-4 mr-1" /> Limpar
        </Button>
      </div>
    </div>
  );
}
