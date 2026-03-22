"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { AppUser } from "@/types";

const createSchema = z.object({
  nome: z.string().min(1, "Nome obrigatório"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  role: z.enum(["admin", "operador", "visualizador"]),
});

const editSchema = z.object({
  nome: z.string().min(1, "Nome obrigatório"),
  role: z.enum(["admin", "operador", "visualizador"]),
});

type CreateData = z.infer<typeof createSchema>;
type EditData = z.infer<typeof editSchema>;

interface UsuarioFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initial?: AppUser | null;
}

async function saveUser(
  isEdit: boolean,
  id: string | undefined,
  values: Record<string, string>
): Promise<{ ok: boolean; error?: string }> {
  const url = "/api/usuarios";
  const body = isEdit ? { id, ...values } : values;
  const method = isEdit ? "PATCH" : "POST";

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const e = await res.json();
    return { ok: false, error: e.error ?? "Erro" };
  }
  return { ok: true };
}

// ── Create sub-form ────────────────────────────────────────────────────────────
function CreateForm({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const {
    handleSubmit,
    register,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateData>({
    resolver: zodResolver(createSchema),
  });

  async function onSubmit(values: CreateData) {
    const result = await saveUser(false, undefined, values as unknown as Record<string, string>);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Usuário criado");
    reset();
    onClose();
    onSaved();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div className="space-y-1">
        <Label>Nome</Label>
        <Input {...register("nome")} />
        {errors.nome && (
          <p className="text-xs text-red-500">{errors.nome.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <Label>E-mail</Label>
        <Input type="email" {...register("email")} />
        {errors.email && (
          <p className="text-xs text-red-500">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <Label>Senha</Label>
        <Input type="password" {...register("password")} />
        {errors.password && (
          <p className="text-xs text-red-500">{errors.password.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <Label>Perfil</Label>
        <Select
          value={watch("role") ?? ""}
          onValueChange={(v) =>
            setValue("role", v as CreateData["role"])
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admin">Administrador</SelectItem>
            <SelectItem value="operador">Operador</SelectItem>
            <SelectItem value="visualizador">Visualizador</SelectItem>
          </SelectContent>
        </Select>
        {errors.role && (
          <p className="text-xs text-red-500">{errors.role.message}</p>
        )}
      </div>

      <DialogFooter className="pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          type="submit"
          className="bg-green-agro-700 hover:bg-green-agro-900"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            "Salvar"
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

// ── Edit sub-form ──────────────────────────────────────────────────────────────
function EditForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: AppUser;
  onClose: () => void;
  onSaved: () => void;
}) {
  const {
    handleSubmit,
    register,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditData>({
    resolver: zodResolver(editSchema),
    defaultValues: { nome: initial.nome, role: initial.role },
  });

  async function onSubmit(values: EditData) {
    const result = await saveUser(true, initial.id, values as unknown as Record<string, string>);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Usuário atualizado");
    reset();
    onClose();
    onSaved();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div className="space-y-1">
        <Label>Nome</Label>
        <Input {...register("nome")} />
        {errors.nome && (
          <p className="text-xs text-red-500">{errors.nome.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <Label>Perfil</Label>
        <Select
          value={watch("role") ?? ""}
          onValueChange={(v) =>
            setValue("role", v as EditData["role"])
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admin">Administrador</SelectItem>
            <SelectItem value="operador">Operador</SelectItem>
            <SelectItem value="visualizador">Visualizador</SelectItem>
          </SelectContent>
        </Select>
        {errors.role && (
          <p className="text-xs text-red-500">{errors.role.message}</p>
        )}
      </div>

      <DialogFooter className="pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          type="submit"
          className="bg-green-agro-700 hover:bg-green-agro-900"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            "Salvar"
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

// ── Public component ───────────────────────────────────────────────────────────
export function UsuarioForm({
  open,
  onClose,
  onSaved,
  initial,
}: UsuarioFormProps) {
  const isEdit = !!initial;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-green-agro-700">
            {isEdit ? "Editar Usuário" : "Novo Usuário"}
          </DialogTitle>
        </DialogHeader>
        {isEdit ? (
          <EditForm initial={initial} onClose={onClose} onSaved={onSaved} />
        ) : (
          <CreateForm onClose={onClose} onSaved={onSaved} />
        )}
      </DialogContent>
    </Dialog>
  );
}
