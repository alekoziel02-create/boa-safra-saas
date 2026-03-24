"use client";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, PieChart, Pie, Cell, Legend,
} from "recharts";

const PRODUCER_COLORS = [
  "#15803d","#86efac","#3b82f6","#eab308","#f97316",
  "#ef4444","#8b5cf6","#06b6d4","#84cc16","#f43f5e",
];

interface CampoChartsProps {
  municipioStats: { municipio: string; area: number }[];
  volumeStats: { cultivar: string; volume: number }[];
  produtorStats: { name: string; value: number }[];
}

export function CampoCharts({ municipioStats, volumeStats, produtorStats }: CampoChartsProps) {
  const volumeLabelWidth = volumeStats.length > 0
    ? Math.min(220, Math.max(100, ...volumeStats.map((r) => r.cultivar.length * 6)))
    : 100;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="bg-white rounded-2xl border p-4">
        <p className="text-sm font-bold text-gray-800 mb-3">Área (ha) por Município</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={municipioStats}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
            <XAxis dataKey="municipio" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip formatter={(v) => Number(v).toFixed(1) + " ha"} />
            <Bar dataKey="area" fill="#15803d" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-2xl border p-4">
        <p className="text-sm font-bold text-gray-800 mb-3">Volume (kg) por Cultivar</p>
        {volumeStats.length === 0 ? (
          <div className="flex items-center justify-center h-[220px] text-sm text-gray-400">
            Sem dados de volume
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={volumeStats} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="cultivar" tick={{ fontSize: 9 }} width={volumeLabelWidth} />
              <Tooltip formatter={(v) => Number(v).toLocaleString("pt-BR") + " kg"} />
              <Bar dataKey="volume" fill="#10b981" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="bg-white rounded-2xl border p-4">
        <p className="text-sm font-bold text-gray-800 mb-3">Distribuição por Produtor</p>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={produtorStats}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="42%"
              outerRadius={80}
              labelLine={false}
              label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                if ((percent ?? 0) < 0.04) return null;
                const RADIAN = Math.PI / 180;
                const radius = (innerRadius ?? 0) + ((outerRadius ?? 0) - (innerRadius ?? 0)) * 0.6;
                const x = (cx ?? 0) + radius * Math.cos(-(midAngle ?? 0) * RADIAN);
                const y = (cy ?? 0) + radius * Math.sin(-(midAngle ?? 0) * RADIAN);
                return (
                  <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
                    {`${((percent ?? 0) * 100).toFixed(0)}%`}
                  </text>
                );
              }}
            >
              {produtorStats.map((_, i) => (
                <Cell key={i} fill={PRODUCER_COLORS[i % PRODUCER_COLORS.length]} />
              ))}
            </Pie>
            <Legend
              layout="horizontal"
              verticalAlign="bottom"
              align="center"
              wrapperStyle={{ fontSize: 11, paddingTop: 12 }}
              formatter={(value) => <span style={{ color: "#374151" }}>{value}</span>}
            />
            <Tooltip formatter={(value, name) => [value, name]} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
