"use client";

import { useState, type FormEvent } from "react";
import { CircleCheckBig } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { SignInNotice } from "@/components/sign-in-notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import { requestQuote } from "@/lib/quotes";
import { useClientId } from "@/lib/session";

type QuoteFormProps = {
  itemId: string;
  itemName: string;
  supplierName: string;
};

function errorMessage(error: unknown): string {
  const status = error instanceof ApiError ? error.status : null;
  if (status === 400) return "Esta publicación ya no recibe cotizaciones.";
  if (status === 0) {
    return "No pudimos conectar con el servidor. Intenta de nuevo.";
  }
  return "No pudimos enviar la solicitud. Intenta de nuevo.";
}

export function QuoteForm({
  itemId,
  itemName,
  supplierName,
}: QuoteFormProps) {
  const clientId = useClientId();
  const [sent, setSent] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!clientId) return;
    const data = new FormData(event.currentTarget);
    const quantity = Number(data.get("quantity") ?? 1);
    const requirement = String(data.get("requirement") ?? "").trim();

    if (requirement.length < 15) {
      setError(
        "Describe tu requerimiento con un poco más de detalle para que el proveedor pueda cotizar."
      );
      return;
    }

    setError("");
    setSending(true);
    try {
      const request = await requestQuote({
        clientId,
        listingId: itemId,
        quantity,
        requirement,
      });
      setSent(request.id);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSending(false);
    }
  }

  if (!clientId) {
    return (
      <div className="mt-8 max-w-xl">
        <SignInNotice action="solicitar una cotización" />
      </div>
    );
  }

  if (sent !== null) {
    return (
      <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
        <CircleCheckBig className="size-8 text-primary" aria-hidden />
        <h2 className="text-xl font-semibold">Solicitud enviada</h2>
        <p className="max-w-md text-muted-foreground">
          {supplierName} recibió tu solicitud n.° {sent}. Cuando responda vas a
          ver el precio, la vigencia y las condiciones en tus cotizaciones.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <ButtonLink href="/quotes">Ver mis cotizaciones</ButtonLink>
          <ButtonLink href="/search" variant="outline">
            Seguir explorando
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 max-w-xl space-y-6">
      <div className="space-y-2">
        <Label htmlFor="quantity">Cantidad</Label>
        <Input
          id="quantity"
          name="quantity"
          type="number"
          min={1}
          max={999}
          defaultValue={1}
          required
          className="max-w-32"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="requirement">Requerimiento</Label>
        <Textarea
          id="requirement"
          name="requirement"
          rows={5}
          placeholder={`Cuéntale a ${supplierName} para qué necesitas ${itemName}: plazo, lugar de entrega, si necesitas factura, y cualquier detalle que cambie el precio.`}
        />
        <p className="text-xs text-muted-foreground">
          Mientras más claro sea, más precisa será la respuesta.
        </p>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <Button type="submit" disabled={sending}>
        {sending ? "Enviando…" : "Enviar solicitud"}
      </Button>
    </form>
  );
}
