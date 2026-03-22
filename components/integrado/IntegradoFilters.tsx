"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";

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

const SELECT_ALL = "__all__";
const toVal = (v: string) => v || SELECT_ALL;
const fromVal = (v: string | null) => (!v || v === SELECT_ALL ? "" : v);

export function IntegradoFilters({
  filters,
  options,
  onChange,
  onClear,
}: IntegradoFiltersProps) {
  const selectFilter = (key: string, label: string, items: string[]) => (
    <Select
      value={toVal(filters[key as keyof typeof filters] ?? "")}
      onValueChange={(v) => onChange(key, fromVal(v as string | null))}
    >
      <SelectTrigger className="w-40 text-sm">
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={SELECT_ALL}>Todos</SelectItem>
        {items.map((item) => (
          <SelectItem key={item} value={item}>
            {item}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div className="bg-white rounded-xl border p-4">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Buscar produtor, cultivar..."
            value={filters.search}
            onChange={(e) => onChange("search", e.target.value)}
            className="pl-9 w-56 text-sm"
          />
        </div>

        {selectFilter("safra", "Safra", options?.safras ?? [])}
        {selectFilter("uf", "UF", options?.ufs ?? [])}
        {selectFilter("status_plantio", "Status", options?.statuses ?? [])}
        {selectFilter("tipo_campo", "Tipo Campo", options?.tiposCampo ?? [])}
        {selectFilter(
          "tipo_contrato",
          "Tipo Contrato",
          options?.tiposContrato ?? []
        )}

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

        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="text-gray-500"
        >
          <X className="w-4 h-4 mr-1" /> Limpar
        </Button>
      </div>
    </div>
  );
}
