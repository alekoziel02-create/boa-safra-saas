"use client";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, PieChart, Pie, Cell, Legend,
} from "recharts";

const PRODUCER_COLORS = [
  "#15803d","#86efac","#3b82f6","#eab308","#f97316",
  "#ef4444","#8b5cf6","#06b6d4","#84cc16","#f43f5e",
];

interface IntegradoChartsProps {
  ufStats: { uf: string; area: number }[];
  cultivarStats: { cultivar: string; volume: number }[];
  produtorStats: { name: string; value: number }[];
  toneladasStats: { cultivar: string; toneladas: number }[];
}

export function IntegradoCharts({ ufStats, cultivarStats, produtorStats, toneladasStats }: IntegradoChartsProps) {
  const cultivarLabelWidth = cultivarStats.length > 0
    ? Math.min(220, Math.max(100, ...cultivarStats.map((r) => r.cultivar.length * 6)))
    : 100;

  const toneladasLabelWidth = toneladasStats.length > 0
    ? Math.min(220, Math.max(100, ...toneladasStats.map((r) => r.cultivar.length * 6)))
    : 100;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-white rounded-2xl border p-4">
        <p className="text-sm font-bold text-gray-800 mb-3">Área (ha) por UF</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={ufStats}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
            <XAxis dataKey="uf" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => Number(v).toFixed(1) + " ha"} />
            <Bar dataKey="area" fill="#15803d" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-2xl border p-4">
        <p className="text-sm font-bold text-gray-800 mb-3">Volume (bags) por Cultivar</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={cultivarStats} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
            <XAxis type="number" tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="cultivar" tick={{ fontSize: 10 }} width={cultivarLabelWidth} />
            <Tooltip formatter={(v) => Number(v).toLocaleString("pt-BR") + " bags"} />
            <Bar dataKey="volume" fill="#86efac" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-2xl border p-4">
        <p className="text-sm font-bold text-gray-800 mb-3">Toneladas por Cultivar</p>
        {toneladasStats.length === 0 ? (
          <div className="flex items-center justify-center h-[220px] text-sm text-gray-400">
            Sem dados de toneladas
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={toneladasStats} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="cultivar" tick={{ fontSize: 10 }} width={toneladasLabelWidth} />
              <Tooltip formatter={(v) => Number(v).toFixed(1) + " t"} />
              <Bar dataKey="toneladas" fill="#10b981" radius={[0, 4, 4, 0]} />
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
