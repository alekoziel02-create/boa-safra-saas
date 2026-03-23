"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { exportToExcel } from "@/services/exportExcel";

interface ExportButtonProps {
  getData: () => Promise<Record<string, unknown>[]> | Record<string, unknown>[];
  filename: string;
}

export function ExportButton({ getData, filename }: ExportButtonProps) {
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      const data = await getData();
      exportToExcel(data, filename);
    } finally {
      setExporting(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      disabled={exporting}
      className="border-green-agro-700 text-green-agro-700 hover:bg-green-agro-50"
    >
      {exporting ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <Download className="w-4 h-4 mr-2" />
      )}
      {exporting ? "Exportando..." : "Exportar Excel"}
    </Button>
  );
}
