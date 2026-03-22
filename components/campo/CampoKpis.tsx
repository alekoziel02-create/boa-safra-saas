import { KpiCard } from "@/components/shared/KpiCard";
import { formatNumber } from "@/lib/utils/index";
import type { CampoKpis } from "@/types";

export function CampoKpisCards({ kpis }: { kpis: CampoKpis | null }) {
  if (!kpis) return null;
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      <KpiCard
        label="Total Campos"
        value={formatNumber(kpis.total_campos)}
      />
      <KpiCard
        label="Área Total (ha)"
        value={formatNumber(kpis.area_total, 1)}
      />
      <KpiCard
        label="Área Colhida (ha)"
        value={formatNumber(kpis.area_colhida, 1)}
        colorClass="border-yellow-500"
      />
      <KpiCard
        label="Volume Total (kg)"
        value={formatNumber(kpis.volume_total_kg)}
      />
      <KpiCard
        label="Produtividade (sc/60kg)"
        value={formatNumber(kpis.produtividade_media, 1)}
        colorClass="border-blue-500"
      />
    </div>
  );
}
