"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Search, X } from "lucide-react";
import { FilterCombobox } from "@/components/shared/FilterCombobox";
import type { CampoFilters } from "@/lib/supabase/queries/campo";

interface CampoFilterOptions {
  produtores: string[];
  cultivares: string[];
  municipios: string[];
  situacoes: string[];
}

interface CampoFiltersProps {
  filters: CampoFilters;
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
    <div className="bg-white rounded-xl border p-4 space-y-3">
      {/* Row 1: text search + comboboxes */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Buscar..."
            value={filters.search ?? ""}
            onChange={(e) => onChange("search", e.target.value)}
            className="pl-9 w-56 text-sm"
          />
        </div>

        <FilterCombobox
          placeholder="Produtor"
          options={options?.produtores ?? []}
          value={filters.produtor ?? ""}
          onChange={(v) => onChange("produtor", v)}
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
          placeholder="Município"
          options={options?.municipios ?? []}
          value={(filters as Record<string, string>).municipio ?? ""}
          onChange={(v) => onChange("municipio", v)}
          width="w-44"
        />

        <FilterCombobox
          placeholder="Situação"
          options={options?.situacoes ?? []}
          value={(filters as Record<string, string>).situacao ?? ""}
          onChange={(v) => onChange("situacao", v)}
          width="w-40"
        />

        <Input
          placeholder="Cooperado"
          value={filters.cooperado ?? ""}
          onChange={(e) => onChange("cooperado", e.target.value)}
          className="w-36 text-sm"
        />

        <Input
          placeholder="Talhão"
          value={filters.talhao ?? ""}
          onChange={(e) => onChange("talhao", e.target.value)}
          className="w-32 text-sm"
        />

        <Button variant="ghost" size="sm" onClick={onClear} className="text-gray-500">
          <X className="w-4 h-4 mr-1" /> Limpar
        </Button>
      </div>

      {/* Row 2: date filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Label className="text-xs text-gray-500 whitespace-nowrap">Plantio de:</Label>
          <Input
            type="date"
            value={filters.data_plantio_inicio_from ?? ""}
            onChange={(e) => onChange("data_plantio_inicio_from", e.target.value)}
            className="w-36 text-sm"
          />
          <Label className="text-xs text-gray-500">até:</Label>
          <Input
            type="date"
            value={filters.data_plantio_inicio_to ?? ""}
            onChange={(e) => onChange("data_plantio_inicio_to", e.target.value)}
            className="w-36 text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <Label className="text-xs text-gray-500 whitespace-nowrap">Colheita de:</Label>
          <Input
            type="date"
            value={filters.data_colheita_from ?? ""}
            onChange={(e) => onChange("data_colheita_from", e.target.value)}
            className="w-36 text-sm"
          />
          <Label className="text-xs text-gray-500">até:</Label>
          <Input
            type="date"
            value={filters.data_colheita_to ?? ""}
            onChange={(e) => onChange("data_colheita_to", e.target.value)}
            className="w-36 text-sm"
          />
        </div>
      </div>
    </div>
  );
}
