"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Inbox } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { QuoteAnswerDialog } from "@/components/quote-answer-dialog";
import { SignInNotice } from "@/components/sign-in-notice";
import { Badge } from "@/components/ui/badge";
import type { QuoteStatus } from "@/data/types";
import { formatDate, formatPrice } from "@/lib/format";
import { getSupplierListings } from "@/lib/listings";
import {
  getSupplierQuotes,
  quoteStatusLabels,
  type QuoteRequest,
} from "@/lib/quotes";
import { useSession, useSupplierId } from "@/lib/session";

const statusVariants: Record<
  QuoteStatus,
  "default" | "secondary" | "outline"
> = {
  sent: "secondary",
  answered: "default",
  expired: "outline",
};

type Result = { supplierId: string } & (
  | {
      failed: false;
      quotes: QuoteRequest[];
      listings: Awaited<ReturnType<typeof getSupplierListings>>;
    }
  | { failed: true }
);

export default function Page() {
  const supplierId = useSupplierId();
  const session = useSession();
  const [result, setResult] = useState<Result | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!supplierId) return;
    let active = true;
    Promise.all([
      getSupplierQuotes(supplierId),
      getSupplierListings(supplierId),
    ]).then(
      ([quotes, listings]) => {
        if (active) {
          setResult({ supplierId, failed: false, quotes, listings });
        }
      },
      () => {
        if (active) setResult({ supplierId, failed: true });
      }
    );
    return () => {
      active = false;
    };
  }, [supplierId, reload]);

  const current = result?.supplierId === supplierId ? result : null;

  if (!supplierId || !current || current.failed) {
    return (
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
        <h1 className="text-2xl font-semibold">Bandeja de cotizaciones</h1>
        {!supplierId ? (
          <div className="mt-8">
            <SignInNotice
              as="proveedor"
              action="ver tu bandeja de cotizaciones"
            />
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

  const { products, services } = current.listings;
  const items = [
    ...products.map((product) => ({ ...product, kind: "product" })),
    ...services.map((service) => ({ ...service, kind: "service" })),
  ];
  const quotes = current.quotes.toSorted(
    (a, b) => b.requestedOn.localeCompare(a.requestedOn) || b.id - a.id
  );
  const pending = quotes.filter((quote) => quote.status === "sent");

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="text-2xl font-semibold">Bandeja de cotizaciones</h1>
      <p className="mt-2 text-muted-foreground">
        Solicitudes recibidas por {session?.name}.{" "}
        {pending.length === 0
          ? "No hay ninguna pendiente de respuesta."
          : pending.length === 1
            ? "Hay 1 pendiente de respuesta."
            : `Hay ${pending.length} pendientes de respuesta.`}
      </p>

      {quotes.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <Inbox className="size-6 text-muted-foreground" aria-hidden />
          <h2 className="text-lg font-semibold">Bandeja vacía</h2>
          <p className="max-w-md text-muted-foreground">
            Cuando un cliente pida una cotización de tus publicaciones, la vas a
            ver acá.
          </p>
          <ButtonLink href="/supplier/listings" variant="outline">
            Ver mis publicaciones
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {quotes.map((quote) => {
            const item = items.find(({ id }) => id === quote.listingId);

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
                      n.° {quote.id} · Cantidad: {quote.quantity} · Recibida el{" "}
                      {formatDate(quote.requestedOn)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <Badge variant={statusVariants[quote.status]}>
                      {quoteStatusLabels[quote.status]}
                    </Badge>
                    {quote.status === "sent" && item ? (
                      <QuoteAnswerDialog
                        quoteId={quote.id}
                        itemName={item.name}
                        quantity={quote.quantity}
                        suggestedSubtotal={item.price * quote.quantity}
                        onAnswered={() => setReload((count) => count + 1)}
                      />
                    ) : null}
                  </div>
                </header>

                <div className="space-y-4 p-4">
                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Requerimiento del cliente
                    </h2>
                    <p className="mt-1 text-sm">{quote.requirement}</p>
                  </div>

                  {quote.quote ? (
                    <div className="rounded-lg border border-border bg-secondary/30 p-4">
                      <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Tu respuesta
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
                          <dt className="text-sm text-muted-foreground">
                            Total
                          </dt>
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
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
