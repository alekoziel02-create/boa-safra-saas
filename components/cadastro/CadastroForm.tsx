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
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Cadastro } from "@/types";

const schema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  cpf_cnpj: z.string().optional().nullable(),
  codigo_postal: z.string().optional().nullable(),
  regiao: z.string().optional().nullable(),
  rua: z.string().optional().nullable(),
  cidade: z.string().optional().nullable(),
  bairro: z.string().optional().nullable(),
  uf: z.string().max(2).optional().nullable(),
  inscricao_estadual: z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

interface CadastroFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initial?: Cadastro | null;
}

export function CadastroForm({
  open,
  onClose,
  onSaved,
  initial,
}: CadastroFormProps) {
  const isEdit = !!initial;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: initial ?? {},
  });

  async function onSubmit(values: FormData) {
    const method = isEdit ? "PUT" : "POST";
    const body = isEdit ? { ...values, id: initial!.id } : values;

    const res = await fetch("/api/cadastro", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json();
      toast.error(err.error ?? "Erro ao salvar");
      return;
    }

    toast.success(isEdit ? "Cadastro atualizado" : "Cadastro criado");
    reset();
    onClose();
    onSaved();
  }

  const field = (
    name: keyof FormData,
    label: string,
    placeholder = ""
  ) => (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} placeholder={placeholder} {...register(name)} />
      {errors[name] && (
        <p className="text-xs text-red-500">{errors[name]?.message}</p>
      )}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-green-agro-700">
            {isEdit ? "Editar Cadastro" : "Novo Cadastro"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          {field("nome", "Nome *", "Nome completo")}
          {field("cpf_cnpj", "CPF / CNPJ", "000.000.000-00")}
          {field("cidade", "Cidade")}
          {field("uf", "UF", "SP")}
          {field("regiao", "Região")}
          {field("rua", "Rua / Endereço")}
          {field("bairro", "Bairro")}
          {field("codigo_postal", "CEP", "00000-000")}
          {field("inscricao_estadual", "Inscrição Estadual")}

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
      </DialogContent>
    </Dialog>
  );
}
