"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Search } from "lucide-react";
import { FilterCombobox } from "@/components/shared/FilterCombobox";
import type { CampoFilters } from "@/lib/supabase/queries/campo";

interface CampoFilterOptions {
  campos: string[];
  produtores: string[];
  cooperados: string[];
  cultivares: string[];
  ufs: string[];
  municipios: string[];
  talhoes: string[];
}

interface CampoFiltersProps {
  filters: CampoFilters & { search: string };
  options: CampoFilterOptions | null;
  onChange: (key: string, value: string) => void;
  onClear: () => void;
}

export function CampoFiltersBar({
  filters,
  options,
  onChange,
  onClear,
}: CampoFiltersProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-[0_1px_4px_rgba(0,0,0,0.07)] p-4">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar..."
            value={filters.search ?? ""}
            onChange={(e) => onChange("search", e.target.value)}
            className="pl-8 w-48 h-9 focus-visible:ring-green-500/20 focus-visible:border-green-500"
          />
        </div>

        <FilterCombobox
          placeholder="Campo"
          options={options?.campos ?? []}
          value={filters.codigo_campo ?? ""}
          onChange={(v) => onChange("codigo_campo", v)}
          width="w-44"
        />

        <FilterCombobox
          placeholder="Produtor"
          options={options?.produtores ?? []}
          value={filters.produtor ?? ""}
          onChange={(v) => onChange("produtor", v)}
          width="w-48"
        />

        <FilterCombobox
          placeholder="Cooperado"
          options={options?.cooperados ?? []}
          value={filters.cooperado ?? ""}
          onChange={(v) => onChange("cooperado", v)}
          width="w-48"
        />

        <FilterCombobox
          placeholder="Cultivar"
          options={options?.cultivares ?? []}
          value={filters.cultivar ?? ""}
          onChange={(v) => onChange("cultivar", v)}
          width="w-44"
        />

        <FilterCombobox
          placeholder="UF"
          options={options?.ufs ?? []}
          value={filters.uf ?? ""}
          onChange={(v) => onChange("uf", v)}
          width="w-28"
        />

        <FilterCombobox
          placeholder="Município"
          options={options?.municipios ?? []}
          value={filters.municipio ?? ""}
          onChange={(v) => onChange("municipio", v)}
          width="w-44"
        />

        <FilterCombobox
          placeholder="Talhão"
          options={options?.talhoes ?? []}
          value={filters.talhao ?? ""}
          onChange={(v) => onChange("talhao", v)}
          width="w-40"
        />

        <Button variant="ghost" size="sm" onClick={onClear} className="text-gray-500">
          <X className="w-4 h-4 mr-1" /> Limpar Filtros
        </Button>
      </div>
    </div>
  );
}
