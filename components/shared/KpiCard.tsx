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
        "animate-in fade-in-0 slide-in-from-bottom-2 duration-300",
        "bg-white rounded-2xl border-t-4 p-5 shadow-[0_1px_4px_rgba(0,0,0,0.07)]",
        colorClass
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
          {label}
        </p>
        {icon && <span className="text-green-agro-700">{icon}</span>}
      </div>
      <p className="text-2xl font-extrabold tracking-tight text-gray-900">{value}</p>
    </div>
  );
}
