"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FileText } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { SignInNotice } from "@/components/sign-in-notice";
import { Badge } from "@/components/ui/badge";
import type { CatalogItem, QuoteStatus, Supplier } from "@/data/types";
import { getSuppliers, searchCatalog } from "@/lib/catalog";
import { formatDate, formatPrice } from "@/lib/format";
import {
  getClientQuotes,
  quoteStatusLabels,
  type QuoteRequest,
} from "@/lib/quotes";
import { useClientId } from "@/lib/session";

const statusVariants: Record<
  QuoteStatus,
  "default" | "secondary" | "outline"
> = {
  sent: "secondary",
  answered: "default",
  expired: "outline",
};

type Result = { clientId: string } & (
  | {
      failed: false;
      quotes: QuoteRequest[];
      items: CatalogItem[];
      suppliers: Supplier[];
    }
  | { failed: true }
);

export default function Page() {
  const clientId = useClientId();
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!clientId) return;
    let active = true;
    Promise.all([
      getClientQuotes(clientId),
      searchCatalog({}),
      getSuppliers(),
    ]).then(
      ([quotes, items, suppliers]) => {
        if (active) {
          setResult({ clientId, failed: false, quotes, items, suppliers });
        }
      },
      () => {
        if (active) setResult({ clientId, failed: true });
      }
    );
    return () => {
      active = false;
    };
  }, [clientId]);

  const current = result?.clientId === clientId ? result : null;

  if (!clientId || !current || current.failed) {
    return (
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
        <h1 className="text-2xl font-semibold">Mis cotizaciones</h1>
        {!clientId ? (
          <div className="mt-8">
            <SignInNotice action="ver tus cotizaciones" />
          </div>
        ) : current?.failed ? (
          <p role="alert" className="mt-8 text-destructive">
            No pudimos cargar tus cotizaciones. Intenta de nuevo.
          </p>
        ) : (
          <p className="mt-8 text-muted-foreground">Cargando cotizaciones…</p>
        )}
      </main>
    );
  }

  const { items, suppliers } = current;
  const quotes = current.quotes.toSorted(
    (a, b) => b.requestedOn.localeCompare(a.requestedOn) || b.id - a.id
  );

  if (quotes.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-3 px-6 py-24 text-center">
        <FileText className="size-6 text-muted-foreground" aria-hidden />
        <h1 className="text-2xl font-semibold">No has pedido cotizaciones</h1>
        <p className="text-muted-foreground">
          Desde la ficha de cualquier equipo o servicio puedes pedirle una
          propuesta formal al proveedor.
        </p>
        <ButtonLink href="/search">Ver el catálogo</ButtonLink>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="text-2xl font-semibold">Mis cotizaciones</h1>
      <p className="mt-2 text-muted-foreground">
        Todas las respuestas usan el mismo formato, así que se pueden comparar
        entre proveedores.
      </p>

      <div className="mt-8 space-y-6">
        {quotes.map((quote) => {
          const item = items.find(({ id }) => id === quote.listingId);
          const supplier = suppliers.find(({ id }) => id === item?.supplierId);

          return (
            <article
              key={quote.id}
              className="rounded-xl border border-border bg-card"
            >
              <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-4">
                <div className="min-w-0">
                  {item ? (
                    <Link
                      href={`/${item.kind}s/${item.id}`}
                      className="font-medium hover:text-primary"
                    >
                      {item.name}
                    </Link>
                  ) : (
                    <p className="font-medium">{quote.listingId}</p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    {supplier ? `${supplier.name} · ` : null}Cantidad:{" "}
                    {quote.quantity} · Enviada el{" "}
                    {formatDate(quote.requestedOn)}
                  </p>
                </div>
                <Badge variant={statusVariants[quote.status]}>
                  {quoteStatusLabels[quote.status]}
                </Badge>
              </header>

              <div className="space-y-4 p-4">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Tu requerimiento
                  </h2>
                  <p className="mt-1 text-sm">{quote.requirement}</p>
                </div>

                {quote.quote ? (
                  <div className="rounded-lg border border-border bg-secondary/30 p-4">
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Respuesta del proveedor
                    </h2>
                    <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <dt className="text-sm text-muted-foreground">
                          Subtotal
                        </dt>
                        <dd className="text-sm">
                          {formatPrice(quote.quote.subtotal)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted-foreground">
                          IGV (18 %)
                        </dt>
                        <dd className="text-sm">
                          {formatPrice(quote.quote.igv)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted-foreground">Total</dt>
                        <dd className="font-heading text-lg font-semibold">
                          {formatPrice(quote.quote.total)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted-foreground">
                          Válida hasta
                        </dt>
                        <dd className="text-sm">
                          {formatDate(quote.quote.validUntil)}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-sm text-muted-foreground">
                          Condiciones
                        </dt>
                        <dd className="text-sm">{quote.quote.conditions}</dd>
                      </div>
                      {quote.quote.notes ? (
                        <div className="sm:col-span-2">
                          <dt className="text-sm text-muted-foreground">
                            Observaciones
                          </dt>
                          <dd className="text-sm">{quote.quote.notes}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    El proveedor todavía no responde.
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
