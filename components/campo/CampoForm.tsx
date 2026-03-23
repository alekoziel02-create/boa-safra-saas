"use client";

import { useEffect } from "react";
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
import type { Campo } from "@/types";

const schema = z.object({
  produtor: z.string().min(1, "Obrigatório"),
  cooperado: z.string().optional().nullable(),
  cultivar: z.string().optional().nullable(),
  municipio: z.string().optional().nullable(),
  uf: z.string().max(2).optional().nullable(),
  area_ha: z.coerce.number().optional().nullable(),
  situacao: z.string().optional().nullable(),
  talhao: z.string().optional().nullable(),
  safra: z.string().optional().nullable(),
  local_beneficiamento: z.string().optional().nullable(),
  propriedade: z.string().optional().nullable(),
  produtividade_sc60kg: z.coerce.number().optional().nullable(),
  volume_kg: z.coerce.number().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

interface CampoFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initial?: Campo | null;
}

export function CampoForm({
  open,
  onClose,
  onSaved,
  initial,
}: CampoFormProps) {
  const isEdit = !!initial;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: initial
      ? {
          produtor: initial.produtor ?? "",
          cooperado: initial.cooperado ?? null,
          cultivar: initial.cultivar ?? null,
          municipio: initial.municipio ?? null,
          uf: initial.uf ?? null,
          area_ha: initial.area_ha ?? null,
          situacao: initial.situacao ?? null,
          talhao: initial.talhao ?? null,
          safra: initial.safra ?? null,
          local_beneficiamento: initial.local_beneficiamento ?? null,
          propriedade: initial.propriedade ?? null,
          produtividade_sc60kg: initial.produtividade_sc60kg ?? null,
          volume_kg: initial.volume_kg ?? null,
        }
      : { produtor: "" },
  });

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      reset((initial ?? {}) as any);
    }
  }, [open, initial]);

  async function onSubmit(values: FormData) {
    const method = isEdit ? "PUT" : "POST";
    const body = isEdit ? { ...values, id: initial!.id } : values;
    const res = await fetch("/api/campo", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const e = await res.json();
      toast.error(e.error ?? "Erro");
      return;
    }
    toast.success(isEdit ? "Campo atualizado" : "Campo criado");
    reset();
    onClose();
    onSaved();
  }

  const tf = (name: keyof FormData, label: string) => (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} {...register(name)} />
      {errors[name] && (
        <p className="text-xs text-red-500">
          {errors[name]?.message as string}
        </p>
      )}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-green-agro-700">
            {isEdit ? "Editar Campo" : "Novo Campo"}
          </DialogTitle>
        </DialogHeader>
        <form
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onSubmit={handleSubmit(onSubmit as any)}
          className="grid grid-cols-2 gap-3"
        >
          {tf("produtor", "Produtor *")}
          {tf("cooperado", "Cooperado")}
          {tf("cultivar", "Cultivar")}
          {tf("municipio", "Município")}
          {tf("uf", "UF")}
          {tf("area_ha", "Área (ha)")}
          {tf("situacao", "Situação")}
          {tf("talhao", "Talhão")}
          {tf("safra", "Safra")}
          {tf("local_beneficiamento", "Local Beneficiamento")}
          {tf("propriedade", "Propriedade")}
          {tf("produtividade_sc60kg", "Produtividade (sc/60kg)")}
          {tf("volume_kg", "Volume (kg)")}

          <DialogFooter className="col-span-2 pt-2">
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
