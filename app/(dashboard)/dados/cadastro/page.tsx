"use client";

import { useState } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { CadastroTable } from "@/components/cadastro/CadastroTable";
import { CadastroForm } from "@/components/cadastro/CadastroForm";
import { CadastroImport } from "@/components/cadastro/CadastroImport";
import { ExportButton } from "@/components/shared/ExportButton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import { useCadastro } from "@/hooks/useCadastro";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import type { Cadastro } from "@/types";

export default function CadastroPage() {
  const { isAdmin } = useAuth();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);
  const { data, count, loading, reload } = useCadastro(
    debouncedSearch,
    page,
    20
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Cadastro | null>(null);

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }
  function openEdit(row: Cadastro) {
    setEditing(row);
    setFormOpen(true);
  }

  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Cadastro" />

      <div className="flex-1 p-6 space-y-4">
        {/* Toolbar */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Buscar por nome ou CPF/CNPJ..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>
          <ExportButton
            getData={() => data as unknown as Record<string, unknown>[]}
            filename="cadastro"
          />
          {isAdmin && (
            <>
              <CadastroImport onImported={reload} />
              <Button
                size="sm"
                className="bg-green-agro-700 hover:bg-green-agro-900"
                onClick={openNew}
              >
                <Plus className="w-4 h-4 mr-1" /> Novo Cadastro
              </Button>
            </>
          )}
        </div>

        {/* Table */}
        <CadastroTable
          data={data}
          count={count}
          page={page}
          pageSize={20}
          loading={loading}
          isAdmin={isAdmin}
          onPageChange={setPage}
          onEdit={openEdit}
        />
      </div>

      <CadastroForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={reload}
        initial={editing}
      />
    </div>
  );
}
