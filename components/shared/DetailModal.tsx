"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface DetailField {
  label: string;
  value: string | number | null | undefined;
}

interface DetailModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  fields: DetailField[];
}

export function DetailModal({
  open,
  onClose,
  title,
  fields,
}: DetailModalProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-green-agro-700">{title}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 mt-4">
          {fields.map(({ label, value }) => (
            <div key={label} className="space-y-0.5">
              <p className="text-xs text-gray-500 font-medium">{label}</p>
              <p className="text-sm text-gray-800">{value ?? "—"}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
