import { KpiCard } from "@/components/shared/KpiCard";
import { formatNumber, formatCurrency } from "@/lib/utils/index";
import type { IntegradoKpis } from "@/types";
import { AreaChart, Sprout } from "lucide-react";

export function IntegradoKpis({ kpis }: { kpis: IntegradoKpis | null }) {
  if (!kpis) return null;
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      <KpiCard
        label="Total Contratos"
        value={formatNumber(kpis.total_contratos)}
        icon={<AreaChart className="w-4 h-4" />}
      />
      <KpiCard
        label="Área Total (ha)"
        value={formatNumber(kpis.area_total, 1)}
      />
      <KpiCard
        label="Cultivando"
        value={formatNumber(kpis.cultivando)}
        colorClass="border-blue-500"
      />
      <KpiCard
        label="Colhendo"
        value={formatNumber(kpis.colhendo)}
        colorClass="border-yellow-500"
      />
      <KpiCard
        label="Colhido"
        value={formatNumber(kpis.colhido)}
        colorClass="border-green-agro-700"
      />
      <KpiCard
        label="Finalizado"
        value={formatNumber(kpis.finalizado)}
        colorClass="border-gray-400"
      />
      <KpiCard
        label="Aguardando"
        value={formatNumber(kpis.aguardando)}
        colorClass="border-orange-400"
      />
      <KpiCard
        label="Volume (bags)"
        value={formatNumber(kpis.volume_total_bag)}
        icon={<Sprout className="w-4 h-4" />}
      />
      <KpiCard
        label="Toneladas"
        value={formatNumber(kpis.toneladas_total, 1) + " t"}
        colorClass="border-emerald-500"
      />
      <KpiCard
        label="Valor Total"
        value={formatCurrency(kpis.valor_total)}
      />
    </div>
  );
}
