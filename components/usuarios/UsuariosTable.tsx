"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { formatDate } from "@/lib/utils/index";
import type { AppUser } from "@/types";

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  admin: { label: "Administrador", color: "bg-green-100 text-green-700" },
  operador: { label: "Operador", color: "bg-blue-100 text-blue-700" },
  visualizador: {
    label: "Visualizador",
    color: "bg-gray-100 text-gray-700",
  },
};

interface UsuariosTableProps {
  users: AppUser[];
  loading: boolean;
  onEdit: (u: AppUser) => void;
}

export function UsuariosTable({
  users,
  loading,
  onEdit,
}: UsuariosTableProps) {
  if (loading)
    return (
      <p className="text-sm text-gray-500 py-8 text-center">
        Carregando...
      </p>
    );
  if (!users.length)
    return (
      <p className="text-sm text-gray-400 py-8 text-center">
        Nenhum usuário encontrado
      </p>
    );

  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-green-agro-50">
            <TableHead className="text-green-agro-700 font-semibold text-xs uppercase">
              Nome
            </TableHead>
            <TableHead className="text-green-agro-700 font-semibold text-xs uppercase">
              E-mail
            </TableHead>
            <TableHead className="text-green-agro-700 font-semibold text-xs uppercase">
              Perfil
            </TableHead>
            <TableHead className="text-green-agro-700 font-semibold text-xs uppercase">
              Criado em
            </TableHead>
            <TableHead className="text-green-agro-700 font-semibold text-xs uppercase">
              Ações
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => {
            const rl = ROLE_LABELS[u.role] ?? {
              label: u.role,
              color: "",
            };
            return (
              <TableRow key={u.id} className="hover:bg-green-agro-50/50">
                <TableCell className="font-medium text-sm">
                  {u.nome || "—"}
                </TableCell>
                <TableCell className="text-sm">{u.email}</TableCell>
                <TableCell>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${rl.color}`}
                  >
                    {rl.label}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-gray-500">
                  {formatDate(u.created_at)}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(u)}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
