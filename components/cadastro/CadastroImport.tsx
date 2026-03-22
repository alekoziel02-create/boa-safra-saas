"use client";

import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CadastroImportProps {
  onImported: () => void;
}

export function CadastroImport({ onImported }: CadastroImportProps) {
  const ref = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);

    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];

    const mapped = rows
      .map((r) => ({
        nome: (r["NOME"] ?? r["nome"] ?? null) as string | null,
        cpf_cnpj: (r["CPF/CNPJ"] ?? r["cpf_cnpj"] ?? null) as
          | string
          | null,
        cidade: (r["CIDADE"] ?? r["cidade"] ?? null) as string | null,
        uf: (r["UF"] ?? r["uf"] ?? null) as string | null,
        regiao: (r["REGIÃO"] ?? r["REGIAO"] ?? r["regiao"] ?? null) as
          | string
          | null,
        rua: (r["RUA"] ?? r["rua"] ?? null) as string | null,
        bairro: (r["BAIRRO"] ?? r["bairro"] ?? null) as string | null,
        codigo_postal: (r["CEP"] ?? r["codigo_postal"] ?? null) as
          | string
          | null,
        inscricao_estadual: (r["INSCRIÇÃO ESTADUAL"] ??
          r["inscricao_estadual"] ??
          null) as string | null,
      }))
      .filter((r) => r.nome);

    const res = await fetch("/api/cadastro/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mapped),
    });

    setLoading(false);
    if (!res.ok) {
      const err = await res.json();
      toast.error(err.error ?? "Erro na importação");
      return;
    }
    const { count } = await res.json();
    toast.success(`${count} registros importados com sucesso`);
    onImported();
    if (ref.current) ref.current.value = "";
  }

  return (
    <div>
      <input
        ref={ref}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleFile}
      />
      <Button
        variant="outline"
        size="sm"
        className="border-green-agro-700 text-green-agro-700 hover:bg-green-agro-50"
        disabled={loading}
        onClick={() => ref.current?.click()}
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Importando...
          </>
        ) : (
          <>
            <Upload className="w-4 h-4 mr-2" /> Importar Excel
          </>
        )}
      </Button>
    </div>
  );
}
