"use client";

import { useState } from "react";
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
import { Pencil, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { DetailModal } from "@/components/shared/DetailModal";
import { formatNumber, formatCurrency } from "@/lib/utils/index";
import type { Integrado } from "@/types";

const STATUS_BADGE: Record<string, string> = {
  CULTIVANDO: "bg-blue-100 text-blue-700",
  COLHENDO: "bg-yellow-100 text-yellow-700",
  COLHIDO: "bg-green-100 text-green-700",
  FINALIZADO: "bg-gray-100 text-gray-700",
  AGUARDANDO: "bg-orange-100 text-orange-700",
};

function integradoDetailFields(row: Integrado) {
  return [
    { label: "Cod. Fornecedor", value: row.cod_fornecedor },
    { label: "Código", value: row.codigo },
    { label: "Código Coop", value: row.codigo_coop },
    { label: "RENASEM", value: row.renasem },
    { label: "ART", value: row.art },
    { label: "Nome Produtor", value: row.nome_produtor },
    { label: "Tipo Contrato", value: row.tipo_contrato },
    { label: "Local Beneficiamento", value: row.local_beneficiamento },
    { label: "Safra", value: row.safra },
    { label: "Insc. Estadual", value: row.inscricao_estadual },
    { label: "Integrado", value: row.integrado },
    { label: "Propriedade", value: row.propriedade },
    { label: "Município", value: row.municipio },
    { label: "UF", value: row.uf },
    { label: "Cod. Responsável", value: row.cod_responsavel },
    { label: "Responsável", value: row.responsavel },
    { label: "Assistente", value: row.assistente },
    { label: "Cultivar", value: row.cultivar },
    { label: "Obtentor", value: row.obtentor },
    { label: "Tecnologia", value: row.tecnologia },
    { label: "Área (ha)", value: formatNumber(row.area_ha, 2) },
    { label: "Meta (ha)", value: formatNumber(row.meta_ha, 2) },
    { label: "Área Plantada (ha)", value: formatNumber(row.area_plantada_ha, 2) },
    { label: "Diferença", value: formatNumber(row.diferenca, 2) },
    { label: "Yield", value: formatNumber(row.yield_val, 2) },
    { label: "Toneladas", value: formatNumber(row.toneladas, 2) },
    { label: "Status Plantio", value: row.status_plantio },
    { label: "Tipo Campo", value: row.tipo_campo },
    { label: "Produtividade Est.", value: formatNumber(row.produtividade_est_ton, 2) },
    { label: "Status Pedido", value: row.status_pedido },
    { label: "Nº Pedido", value: row.nr_pedido },
    { label: "Nº Contrato", value: row.nr_contrato },
    { label: "Cultivar UF", value: row.cultivar_uf },
    { label: "Pop. Recomendada", value: formatNumber(row.pop_recomendada) },
    { label: "Pop. Plantada", value: formatNumber(row.pop_plantada) },
    { label: "Vol. Calculado (bag)", value: formatNumber(row.volume_calculado_bag) },
    { label: "Volume (bag)", value: formatNumber(row.volume_bag) },
    { label: "Vol. Diferença (bag)", value: formatNumber(row.volume_diferenca_bag) },
    { label: "Tratamento", value: row.tratamento },
    { label: "Valor Total", value: formatCurrency(row.valor_total) },
    { label: "Valor/ha", value: formatCurrency(row.valor_ha) },
    { label: "Obs.", value: row.obs },
  ];
}

interface IntegradoTableProps {
  data: Integrado[];
  count: number;
  page: number;
  pageSize: number;
  loading: boolean;
  isAdmin: boolean;
  onPageChange: (p: number) => void;
  onEdit: (row: Integrado) => void;
}

export function IntegradoTable({
  data,
  count,
  page,
  pageSize,
  loading,
  isAdmin,
  onPageChange,
  onEdit,
}: IntegradoTableProps) {
  const [detail, setDetail] = useState<Integrado | null>(null);
  const totalPages = Math.ceil(count / pageSize) || 1;

  const columns: ColumnDef<Integrado>[] = [
    { accessorKey: "nome_produtor", header: "Produtor" },
    { accessorKey: "safra", header: "Safra" },
    { accessorKey: "uf", header: "UF" },
    { accessorKey: "municipio", header: "Município" },
    { accessorKey: "cultivar", header: "Cultivar" },
    { accessorKey: "local_beneficiamento", header: "Local Beneficiamento" },
    {
      accessorKey: "area_ha",
      header: "Área (ha)",
      cell: ({ row }) => formatNumber(row.original.area_ha, 1),
    },
    {
      accessorKey: "status_plantio",
      header: "Status",
      cell: ({ row }) => {
        const s = row.original.status_plantio ?? "";
        return (
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[s] ?? ""}`}
          >
            {s}
          </span>
        );
      },
    },
    {
      accessorKey: "valor_total",
      header: "Valor Total",
      cell: ({ row }) => formatCurrency(row.original.valor_total),
    },
    {
      id: "actions",
      header: "Ações",
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDetail(row.original)}
          >
            <Eye className="w-4 h-4" />
          </Button>
          {isAdmin && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(row.original)}
            >
              <Pencil className="w-4 h-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: totalPages,
  });

  if (loading)
    return (
      <div className="space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  if (!data.length)
    return (
      <div className="text-center py-12 text-gray-400">
        Nenhum registro encontrado
      </div>
    );

  return (
    <>
      <div className="space-y-3">
        <div className="rounded-lg border bg-white overflow-x-auto">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id} className="bg-gray-50">
                  {hg.headers.map((h) => (
                    <TableHead
                      key={h.id}
                      className="bg-gray-50 text-[11px] font-semibold uppercase tracking-wider text-gray-500"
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
                  className="hover:bg-green-50/50 transition-colors duration-100"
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
              className="rounded-lg text-sm font-medium"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg text-sm font-medium"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {detail && (
        <DetailModal
          open={!!detail}
          onClose={() => setDetail(null)}
          title={`Detalhes — ${detail.nome_produtor ?? ""}`}
          fields={integradoDetailFields(detail)}
        />
      )}
    </>
  );
}
