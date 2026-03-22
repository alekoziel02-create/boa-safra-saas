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
      <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500">{user?.email}</span>
        <Badge
          variant="outline"
          className="border-green-agro-700 text-green-agro-700"
        >
          {roleLabels[role] ?? role}
        </Badge>
      </div>
    </header>
  );
}
