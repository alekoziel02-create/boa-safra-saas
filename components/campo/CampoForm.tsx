"use client";

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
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

  const defaultValues: FormData = {
    produtor: initial?.produtor ?? "",
    cooperado: initial?.cooperado ?? "",
    cultivar: initial?.cultivar ?? "",
    municipio: initial?.municipio ?? "",
    uf: initial?.uf ?? "",
    area_ha: initial?.area_ha ?? null,
    situacao: initial?.situacao ?? "",
    talhao: initial?.talhao ?? "",
    safra: initial?.safra ?? "",
    local_beneficiamento: initial?.local_beneficiamento ?? "",
    propriedade: initial?.propriedade ?? "",
    produtividade_sc60kg: initial?.produtividade_sc60kg ?? null,
    volume_kg: initial?.volume_kg ?? null,
  };

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues,
  });

  useEffect(() => {
    if (open) {
      reset({
        produtor: initial?.produtor ?? "",
        cooperado: initial?.cooperado ?? "",
        cultivar: initial?.cultivar ?? "",
        municipio: initial?.municipio ?? "",
        uf: initial?.uf ?? "",
        area_ha: initial?.area_ha ?? null,
        situacao: initial?.situacao ?? "",
        talhao: initial?.talhao ?? "",
        safra: initial?.safra ?? "",
        local_beneficiamento: initial?.local_beneficiamento ?? "",
        propriedade: initial?.propriedade ?? "",
        produtividade_sc60kg: initial?.produtividade_sc60kg ?? null,
        volume_kg: initial?.volume_kg ?? null,
      });
    }
  }, [open, initial, reset]);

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
      <Label htmlFor={name} className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1 block">{label}</Label>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Input
            id={name}
            className="rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
            {...field}
            value={(field.value as string) ?? ""}
            onChange={(e) => field.onChange(e.target.value)}
          />
        )}
      />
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
          <DialogTitle className="text-lg font-bold tracking-tight">
            {isEdit ? "Editar Campo" : "Novo Campo"}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(onSubmit as never)}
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
              className="bg-green-agro-700 hover:bg-green-agro-900 font-semibold rounded-lg transition-colors"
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
