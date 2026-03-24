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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Integrado } from "@/types";

const STATUS_OPTIONS = [
  "CULTIVANDO",
  "COLHENDO",
  "COLHIDO",
  "FINALIZADO",
  "AGUARDANDO",
];

const schema = z.object({
  nome_produtor: z.string().min(1, "Obrigatório"),
  safra: z.string().optional().nullable(),
  uf: z.string().max(2).optional().nullable(),
  municipio: z.string().optional().nullable(),
  cultivar: z.string().optional().nullable(),
  area_ha: z.coerce.number().optional().nullable(),
  status_plantio: z.string().optional().nullable(),
  tipo_campo: z.string().optional().nullable(),
  tipo_contrato: z.string().optional().nullable(),
  responsavel: z.string().optional().nullable(),
  assistente: z.string().optional().nullable(),
  valor_total: z.coerce.number().optional().nullable(),
  volume_bag: z.coerce.number().optional().nullable(),
  obs: z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

interface IntegradoFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initial?: Integrado | null;
}

export function IntegradoForm({
  open,
  onClose,
  onSaved,
  initial,
}: IntegradoFormProps) {
  const isEdit = !!initial;

  const defaultValues: FormData = {
    nome_produtor: initial?.nome_produtor ?? "",
    safra: initial?.safra ?? "",
    uf: initial?.uf ?? "",
    municipio: initial?.municipio ?? "",
    cultivar: initial?.cultivar ?? "",
    area_ha: initial?.area_ha ?? null,
    status_plantio: initial?.status_plantio ?? "",
    tipo_campo: initial?.tipo_campo ?? "",
    tipo_contrato: initial?.tipo_contrato ?? "",
    responsavel: initial?.responsavel ?? "",
    assistente: initial?.assistente ?? "",
    valor_total: initial?.valor_total ?? null,
    volume_bag: initial?.volume_bag ?? null,
    obs: initial?.obs ?? "",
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
        nome_produtor: initial?.nome_produtor ?? "",
        safra: initial?.safra ?? "",
        uf: initial?.uf ?? "",
        municipio: initial?.municipio ?? "",
        cultivar: initial?.cultivar ?? "",
        area_ha: initial?.area_ha ?? null,
        status_plantio: initial?.status_plantio ?? "",
        tipo_campo: initial?.tipo_campo ?? "",
        tipo_contrato: initial?.tipo_contrato ?? "",
        responsavel: initial?.responsavel ?? "",
        assistente: initial?.assistente ?? "",
        valor_total: initial?.valor_total ?? null,
        volume_bag: initial?.volume_bag ?? null,
        obs: initial?.obs ?? "",
      });
    }
  }, [open, initial, reset]);

  async function onSubmit(values: FormData) {
    const method = isEdit ? "PUT" : "POST";
    const body = isEdit ? { ...values, id: initial!.id } : values;
    const res = await fetch("/api/integrado", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const e = await res.json();
      toast.error(e.error ?? "Erro");
      return;
    }
    toast.success(isEdit ? "Integrado atualizado" : "Integrado criado");
    reset();
    onClose();
    onSaved();
  }

  const tf = (name: keyof FormData, label: string, placeholder = "") => (
    <div className="space-y-1">
      <Label htmlFor={name} className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1 block">{label}</Label>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Input
            id={name}
            placeholder={placeholder}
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
            {isEdit ? "Editar Integrado" : "Novo Integrado"}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(onSubmit as never)}
          className="grid grid-cols-2 gap-3"
        >
          {tf("nome_produtor", "Produtor *")}
          {tf("safra", "Safra")}
          {tf("uf", "UF")}
          {tf("municipio", "Município")}
          {tf("cultivar", "Cultivar")}
          {tf("area_ha", "Área (ha)")}

          <div className="space-y-1">
            <Label className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1 block">Status Plantio</Label>
            <Controller
              name="status_plantio"
              control={control}
              render={({ field }) => (
                <Select
                  value={(field.value as string) ?? ""}
                  onValueChange={(v) => field.onChange(v)}
                >
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {tf("tipo_campo", "Tipo Campo")}
          {tf("tipo_contrato", "Tipo Contrato")}
          {tf("responsavel", "Responsável")}
          {tf("assistente", "Assistente")}
          {tf("valor_total", "Valor Total")}
          {tf("volume_bag", "Volume (bag)")}
          <div className="col-span-2 space-y-1">
            <Label className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1 block">Obs.</Label>
            <Controller
              name="obs"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  value={(field.value as string) ?? ""}
                  onChange={(e) => field.onChange(e.target.value)}
                />
              )}
            />
          </div>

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
