"use client";

import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/badge";

interface AppHeaderProps {
  title: string;
}

const roleLabels: Record<string, string> = {
  admin: "Administrador",
  operador: "Operador",
  visualizador: "Visualizador",
};

export function AppHeader({ title }: AppHeaderProps) {
  const { user, role } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <h1 className="text-xl font-bold tracking-tight text-gray-900">{title}</h1>
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-gray-500">{user?.email}</span>
        <Badge
          variant="outline"
          className="border border-green-200 bg-green-50 text-green-700 text-xs font-semibold"
        >
          {roleLabels[role] ?? role}
        </Badge>
      </div>
    </header>
  );
}
