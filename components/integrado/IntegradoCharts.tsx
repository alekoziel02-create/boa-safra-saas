"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { Integrado } from "@/types";

const STATUS_COLORS: Record<string, string> = {
  CULTIVANDO: "#3b82f6",
  COLHENDO: "#eab308",
  COLHIDO: "#15803d",
  FINALIZADO: "#9ca3af",
  AGUARDANDO: "#f97316",
};

function groupBy<T>(arr: T[], key: keyof T): Record<string, T[]> {
  return arr.reduce(
    (acc, item) => {
      const k = String(item[key] ?? "Outros");
      acc[k] = [...(acc[k] ?? []), item];
      return acc;
    },
    {} as Record<string, T[]>
  );
}

export function IntegradoCharts({ data }: { data: Integrado[] }) {
  const byUf = Object.entries(groupBy(data, "uf"))
    .map(([uf, rows]) => ({
      uf: uf || "N/I",
      area: rows.reduce((s, r) => s + (r.area_ha ?? 0), 0),
    }))
    .sort((a, b) => b.area - a.area)
    .slice(0, 10);

  const byCultivar = Object.entries(groupBy(data, "cultivar"))
    .map(([cultivar, rows]) => ({
      cultivar: (cultivar || "N/I").slice(0, 12),
      volume: rows.reduce((s, r) => s + (r.volume_bag ?? 0), 0),
    }))
    .sort((a, b) => b.volume - a.volume)
    .slice(0, 8);

  const byStatus = Object.entries(groupBy(data, "status_plantio")).map(
    ([status, rows]) => ({ name: status || "N/I", value: rows.length })
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="bg-white rounded-xl border p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">
          Área (ha) por UF
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byUf}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
            <XAxis dataKey="uf" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => (Number(v)).toFixed(1) + " ha"} />
            <Bar dataKey="area" fill="#15803d" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl border p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">
          Volume (bags) por Cultivar
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byCultivar} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
            <XAxis type="number" tick={{ fontSize: 10 }} />
            <YAxis
              type="category"
              dataKey="cultivar"
              tick={{ fontSize: 10 }}
              width={80}
            />
            <Tooltip />
            <Bar dataKey="volume" fill="#86efac" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl border p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">
          Distribuição por Status
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={byStatus}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={70}
              label={({ name, percent }) =>
                `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
              }
            >
              {byStatus.map((entry, i) => (
                <Cell
                  key={i}
                  fill={STATUS_COLORS[entry.name] ?? "#d1fae5"}
                />
              ))}
            </Pie>
            <Legend />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
