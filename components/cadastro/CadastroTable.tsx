"use client";

import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Pencil, ChevronLeft, ChevronRight } from "lucide-react";
import type { Cadastro } from "@/types";

interface CadastroTableProps {
  data: Cadastro[];
  count: number;
  page: number;
  pageSize: number;
  loading: boolean;
  isAdmin: boolean;
  onPageChange: (page: number) => void;
  onEdit: (row: Cadastro) => void;
}

export function CadastroTable({
  data,
  count,
  page,
  pageSize,
  loading,
  isAdmin,
  onPageChange,
  onEdit,
}: CadastroTableProps) {
  const totalPages = Math.ceil(count / pageSize) || 1;

  const columns: ColumnDef<Cadastro>[] = [
    { accessorKey: "nome", header: "Nome" },
    { accessorKey: "cpf_cnpj", header: "CPF/CNPJ" },
    { accessorKey: "cidade", header: "Cidade" },
    { accessorKey: "uf", header: "UF" },
    { accessorKey: "regiao", header: "Região" },
    { accessorKey: "inscricao_estadual", header: "Insc. Estadual" },
    ...(isAdmin
      ? [
          {
            id: "actions",
            header: "Ações",
            cell: ({ row }: { row: { original: Cadastro } }) => (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(row.original)}
              >
                <Pencil className="w-4 h-4" />
              </Button>
            ),
          } as ColumnDef<Cadastro>,
        ]
      : []),
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: totalPages,
  });

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p>Nenhum registro encontrado</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id} className="bg-green-agro-50">
                {hg.headers.map((h) => (
                  <TableHead
                    key={h.id}
                    className="text-green-agro-700 font-semibold text-xs uppercase"
                  >
                    {flexRender(
                      h.column.columnDef.header,
                      h.getContext()
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className="hover:bg-green-agro-50/50"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="text-sm">
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext()
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between px-1">
        <p className="text-sm text-gray-500">
          {count} registros — Página {page} de {totalPages}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
