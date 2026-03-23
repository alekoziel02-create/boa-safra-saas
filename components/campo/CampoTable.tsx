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
import { formatNumber, formatDate } from "@/lib/utils/index";
import type { Campo } from "@/types";

function campoDetailFields(row: Campo) {
  return [
    { label: "Código Coop", value: row.codigo_coop },
    { label: "Código Campo", value: row.codigo_campo },
    { label: "RENASEM", value: row.renasem },
    { label: "Produtor", value: row.produtor },
    { label: "Local Beneficiamento", value: row.local_beneficiamento },
    { label: "Safra", value: row.safra },
    { label: "Cooperado", value: row.cooperado },
    { label: "CPF/CNPJ", value: row.cpf_cnpj },
    { label: "Propriedade", value: row.propriedade },
    { label: "Insc. Estadual", value: row.inscricao_estadual },
    { label: "Talhão", value: row.talhao },
    { label: "Irrigação", value: row.irrigacao },
    { label: "Município", value: row.municipio },
    { label: "UF", value: row.uf },
    { label: "Responsável", value: row.responsavel },
    { label: "Assistente", value: row.assistente },
    { label: "Cultivar", value: row.cultivar },
    { label: "Obtentor", value: row.obtentor },
    { label: "Tecnologia", value: row.tecnologia },
    { label: "Cat. Base", value: row.cat_base },
    { label: "Cat. Inscrição", value: row.cat_inscricao },
    { label: "Área (ha)", value: formatNumber(row.area_ha, 2) },
    { label: "Estande (pl/m)", value: formatNumber(row.estande) },
    { label: "Cultura Anterior", value: row.cultura_anterior },
    {
      label: "Produtividade (sc/60kg)",
      value: formatNumber(row.produtividade_sc60kg, 1),
    },
    { label: "Volume (kg)", value: formatNumber(row.volume_kg) },
    { label: "Ciclo", value: row.ciclo },
    { label: "Data Base", value: formatDate(row.data_base) },
    {
      label: "Data Plantio Início",
      value: formatDate(row.data_plantio_inicio),
    },
    { label: "Data Plantio Fim", value: formatDate(row.data_plantio_fim) },
    { label: "Mês", value: row.mes },
    { label: "Semana Plantio", value: row.semana_plantio },
    {
      label: "Latitude",
      value: row.latitude != null ? String(row.latitude) : null,
    },
    {
      label: "Longitude",
      value: row.longitude != null ? String(row.longitude) : null,
    },
    { label: "Prazo Inscrição", value: formatDate(row.prazo_inscricao) },
    {
      label: "Prev. Florescimento",
      value: formatDate(row.prev_florescimento),
    },
    { label: "Prev. Enchimento", value: formatDate(row.prev_enchimento) },
    { label: "Estádio Fenológico", value: row.estadio_fenologico },
    { label: "Prev. Colheita", value: formatDate(row.prev_colheita) },
    { label: "Prev. Semana Colheita", value: row.prev_semana_colheita },
    { label: "Situação", value: row.situacao },
    { label: "Data Colheita", value: formatDate(row.data_colheita) },
    { label: "Área Colhida (ha)", value: formatNumber(row.area_colhida, 2) },
    {
      label: "Área Descartada (ha)",
      value: formatNumber(row.area_descartada, 2),
    },
    { label: "Nota", value: row.nota },
    { label: "Motivo", value: row.motivo },
  ];
}

interface CampoTableProps {
  data: Campo[];
  count: number;
  page: number;
  pageSize: number;
  loading: boolean;
  isAdmin: boolean;
  onPageChange: (p: number) => void;
  onEdit: (row: Campo) => void;
}

export function CampoTable({
  data,
  count,
  page,
  pageSize,
  loading,
  isAdmin,
  onPageChange,
  onEdit,
}: CampoTableProps) {
  const [detail, setDetail] = useState<Campo | null>(null);
  const totalPages = Math.ceil(count / pageSize) || 1;

  const columns: ColumnDef<Campo>[] = [
    { accessorKey: "codigo_campo", header: "Campo" },
    { accessorKey: "produtor", header: "Produtor" },
    { accessorKey: "cooperado", header: "Cooperado" },
    { accessorKey: "cultivar", header: "Cultivar" },
    { accessorKey: "municipio", header: "Município" },
    { accessorKey: "uf", header: "UF" },
    {
      accessorKey: "area_ha",
      header: "Área (ha)",
      cell: ({ row }) => formatNumber(row.original.area_ha, 1),
    },
    { accessorKey: "situacao", header: "Situação" },
    {
      accessorKey: "produtividade_sc60kg",
      header: "Produtividade",
      cell: ({ row }) => formatNumber(row.original.produtividade_sc60kg, 1),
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
        <div className="rounded-lg border bg-white overflow-hidden">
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
          title={`Detalhes — ${detail.produtor ?? ""}`}
          fields={campoDetailFields(detail)}
        />
      )}
    </>
  );
}
