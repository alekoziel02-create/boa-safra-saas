import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  colorClass?: string;
}

export function KpiCard({
  label,
  value,
  icon,
  colorClass = "border-green-agro-700",
}: KpiCardProps) {
  return (
    <div
      className={cn(
        "bg-white rounded-xl border-t-4 p-4 shadow-sm",
        colorClass
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
          {label}
        </p>
        {icon && <span className="text-green-agro-700">{icon}</span>}
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
