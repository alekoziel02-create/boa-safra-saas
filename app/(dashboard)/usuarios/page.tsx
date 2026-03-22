"use client";

import { useEffect, useState } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { UsuariosTable } from "@/components/usuarios/UsuariosTable";
import { UsuarioForm } from "@/components/usuarios/UsuarioForm";
import { ExportButton } from "@/components/shared/ExportButton";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import type { AppUser } from "@/types";

export default function UsuariosPage() {
  const { isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);

  useEffect(() => {
    if (!authLoading && !isAdmin) router.replace("/dados/integrado");
  }, [authLoading, isAdmin, router]);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/usuarios");
    if (res.ok) setUsers(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  if (authLoading || !isAdmin) return null;

  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Usuários" />
      <div className="flex-1 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">{users.length} usuários</p>
          <div className="flex gap-2">
            <ExportButton
              getData={() => users as unknown as Record<string, unknown>[]}
              filename="usuarios"
            />
            <Button
              size="sm"
              className="bg-green-agro-700 hover:bg-green-agro-900"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="w-4 h-4 mr-1" /> Novo Usuário
            </Button>
          </div>
        </div>

        <UsuariosTable
          users={users}
          loading={loading}
          onEdit={(u) => {
            setEditing(u);
            setFormOpen(true);
          }}
        />
      </div>

      <UsuarioForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={load}
        initial={editing}
      />
    </div>
  );
}
