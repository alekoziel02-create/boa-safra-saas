"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import type { CampoFilters } from "@/lib/supabase/queries/campo";

interface CampoFiltersProps {
  filters: CampoFilters;
  onChange: (key: string, value: string) => void;
  onClear: () => void;
}

export function CampoFiltersBar({
  filters,
  onChange,
  onClear,
}: CampoFiltersProps) {
  const f = (key: keyof CampoFilters, placeholder: string) => (
    <Input
      placeholder={placeholder}
      value={(filters[key] as string) ?? ""}
      onChange={(e) => onChange(key, e.target.value)}
      className="w-36 text-sm"
    />
  );

  return (
    <div className="bg-white rounded-xl border p-4">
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
        {f("produtor", "Produtor")}
        {f("local_beneficiamento", "Local Benef.")}
        {f("cooperado", "Cooperado")}
        {f("propriedade", "Propriedade")}
        {f("cultivar", "Cultivar")}
        {f("talhao", "Talhão")}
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
