"use client";

import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { exportToExcel } from "@/services/exportExcel";

interface ExportButtonProps {
  getData: () => Record<string, unknown>[];
  filename: string;
}

export function ExportButton({ getData, filename }: ExportButtonProps) {
  function handleExport() {
    const data = getData();
    exportToExcel(data, filename);
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      className="border-green-agro-700 text-green-agro-700 hover:bg-green-agro-50"
    >
      <Download className="w-4 h-4 mr-2" />
      Exportar Excel
    </Button>
  );
}
