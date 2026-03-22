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
import type { Campo } from "@/types";

const SITUACAO_COLORS = [
  "#15803d",
  "#eab308",
  "#3b82f6",
  "#9ca3af",
  "#f97316",
  "#ef4444",
];

function groupBy<T>(arr: T[], key: keyof T): Record<string, T[]> {
  return arr.reduce(
    (acc, item) => {
      const k = String(item[key] ?? "N/I");
      acc[k] = [...(acc[k] ?? []), item];
      return acc;
    },
    {} as Record<string, T[]>
  );
}

export function CampoCharts({ data }: { data: Campo[] }) {
  const byMunicipio = Object.entries(groupBy(data, "municipio"))
    .map(([m, rows]) => ({
      municipio: (m || "N/I").slice(0, 12),
      area: rows.reduce((s, r) => s + (r.area_ha ?? 0), 0),
    }))
    .sort((a, b) => b.area - a.area)
    .slice(0, 8);

  const byCultivar = Object.entries(groupBy(data, "cultivar"))
    .map(([c, rows]) => {
      const vals = rows
        .map((r) => r.produtividade_sc60kg ?? 0)
        .filter((v) => v > 0);
      return {
        cultivar: (c || "N/I").slice(0, 12),
        prod:
          vals.length
            ? vals.reduce((a, b) => a + b, 0) / vals.length
            : 0,
      };
    })
    .sort((a, b) => b.prod - a.prod)
    .slice(0, 8);

  const bySituacao = Object.entries(groupBy(data, "situacao")).map(
    ([s, rows]) => ({ name: s || "N/I", value: rows.length })
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="bg-white rounded-xl border p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">
          Área (ha) por Município
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byMunicipio}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
            <XAxis dataKey="municipio" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip formatter={(v) => Number(v).toFixed(1) + " ha"} />
            <Bar dataKey="area" fill="#15803d" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl border p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">
          Produtividade por Cultivar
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
            <Tooltip
              formatter={(v) => Number(v).toFixed(1) + " sc/60kg"}
            />
            <Bar dataKey="prod" fill="#86efac" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl border p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">
          Distribuição por Situação
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={bySituacao}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={70}
              label={({ percent }) =>
                `${((percent ?? 0) * 100).toFixed(0)}%`
              }
            >
              {bySituacao.map((_, i) => (
                <Cell
                  key={i}
                  fill={SITUACAO_COLORS[i % SITUACAO_COLORS.length]}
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
