"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { answerQuote } from "@/lib/quotes";

type QuoteAnswerDialogProps = {
  quoteId: number;
  itemName: string;
  quantity: number;
  suggestedSubtotal: number;
  onAnswered: () => void;
};

function errorMessage(status: number | undefined) {
  if (status === 409) return "Esta cotización ya fue respondida.";
  if (status === 400) {
    return "Revisa el subtotal, la vigencia y las condiciones.";
  }
  if (status === 0) {
    return "No pudimos conectar con el servidor. Intenta de nuevo.";
  }
  return "No pudimos enviar la respuesta. Intenta de nuevo.";
}

export function QuoteAnswerDialog({
  quoteId,
  itemName,
  quantity,
  suggestedSubtotal,
  onAnswered,
}: QuoteAnswerDialogProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [subtotal, setSubtotal] = useState(() =>
    String(Math.round(suggestedSubtotal * 100) / 100)
  );
  const igv = Math.round(Number(subtotal) * 18) / 100;
  const total = Math.round((Number(subtotal) + igv) * 100) / 100;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const validityDays = Number(data.get("validityDays") ?? 0);
    const conditions = String(data.get("conditions") ?? "").trim();
    const notes = String(data.get("notes") ?? "").trim();

    if (Number(subtotal) <= 0) {
      setError("El subtotal tiene que ser mayor a cero.");
      return;
    }

    if (validityDays < 1) {
      setError("La vigencia tiene que ser de al menos un día.");
      return;
    }

    if (conditions.length < 10) {
      setError("Detalla las condiciones: plazo de entrega, garantía, envío.");
      return;
    }

    setError("");
    setPending(true);
    try {
      await answerQuote(quoteId, {
        validityDays,
        subtotal: Number(subtotal),
        conditions,
        notes,
      });
      setOpen(false);
      onAnswered();
    } catch (cause) {
      const status = cause instanceof ApiError ? cause.status : undefined;
      setError(errorMessage(status));
      setPending(false);
      if (status === 409) onAnswered();
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm">Responder</Button>} />

      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Responder cotización</DialogTitle>
            <DialogDescription>
              {quantity} × {itemName}. Todas las respuestas usan este formato
              para que el cliente pueda compararlas.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`subtotal-${quoteId}`}>
                  Subtotal sin IGV (S/)
                </Label>
                <Input
                  id={`subtotal-${quoteId}`}
                  name="subtotal"
                  type="number"
                  min={0.01}
                  step={0.01}
                  max={9999999.99}
                  value={subtotal}
                  onChange={(event) => setSubtotal(event.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`validity-${quoteId}`}>Vigencia (días)</Label>
                <Input
                  id={`validity-${quoteId}`}
                  name="validityDays"
                  type="number"
                  min={1}
                  step={1}
                  defaultValue={15}
                  required
                />
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              IGV (18 %): {formatPrice(igv)} · Total: {formatPrice(total)}
            </p>

            <div className="space-y-2">
              <Label htmlFor={`conditions-${quoteId}`}>Condiciones</Label>
              <Textarea
                id={`conditions-${quoteId}`}
                name="conditions"
                rows={3}
                placeholder="Plazo de entrega, garantía, forma de envío, requisitos de facturación."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`notes-${quoteId}`}>Observaciones</Label>
              <Textarea
                id={`notes-${quoteId}`}
                name="notes"
                rows={2}
                placeholder="Lo que el cliente debe saber y no entra en las condiciones."
              />
            </div>

            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="ghost">
                  Cancelar
                </Button>
              }
            />
            <Button type="submit" disabled={pending}>
              {pending ? "Enviando…" : "Enviar respuesta"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
