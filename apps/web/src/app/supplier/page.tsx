"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, Ban, Clock, FileText, Inbox, Package } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { SignInNotice } from "@/components/sign-in-notice";
import { getSupplierAccount, type SupplierAccount } from "@/lib/catalog";
import { getSupplierListings } from "@/lib/listings";
import { getSupplierQuotes, type QuoteRequest } from "@/lib/quotes";
import { useSupplierId } from "@/lib/session";

type Result = { supplierId: string } & (
  | {
      failed: false;
      supplier: SupplierAccount;
      listings: number;
      quotes: QuoteRequest[];
    }
  | { failed: true }
);

export default function Page() {
  const supplierId = useSupplierId();
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!supplierId) return;
    let active = true;
    Promise.all([
      getSupplierAccount(supplierId),
      getSupplierListings(supplierId),
      getSupplierQuotes(supplierId),
    ]).then(
      ([supplier, { products, services }, quotes]) => {
        if (!active) return;
        const listings = [...products, ...services].filter(
          ({ status }) => status === "ACTIVE"
        ).length;
        setResult(
          supplier
            ? { supplierId, failed: false, supplier, listings, quotes }
            : { supplierId, failed: true }
        );
      },
      () => {
        if (active) setResult({ supplierId, failed: true });
      }
    );
    return () => {
      active = false;
    };
  }, [supplierId]);

  const current = result?.supplierId === supplierId ? result : null;

  if (!supplierId || !current || current.failed) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        <h1 className="text-2xl font-semibold">Panel del proveedor</h1>
        {!supplierId ? (
          <div className="mt-8">
            <SignInNotice as="proveedor" action="ver tu panel" />
          </div>
        ) : current?.failed ? (
          <p role="alert" className="mt-8 text-destructive">
            No pudimos cargar tu panel. Intenta de nuevo.
          </p>
        ) : (
          <p className="mt-8 text-muted-foreground">Cargando panel…</p>
        )}
      </main>
    );
  }

  const { supplier, listings, quotes } = current;
  const pending = quotes.filter((quote) => quote.status === "sent").length;
  const answered = quotes.filter((quote) => quote.status === "answered").length;

  const metrics = [
    { label: "Publicaciones activas", value: listings, icon: Package },
    { label: "Cotizaciones por responder", value: pending, icon: Inbox },
    { label: "Cotizaciones respondidas", value: answered, icon: FileText },
  ];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Panel del proveedor</h1>
        <p className="flex flex-wrap items-center gap-2 text-muted-foreground">
          {supplier.name} · {supplier.district}
          {supplier.status === "verified" ? (
            <span className="flex items-center gap-1 text-sm text-primary">
              <BadgeCheck className="size-4" aria-hidden />
              Verificado
            </span>
          ) : supplier.status === "suspended" ? (
            <span className="flex items-center gap-1 text-sm text-destructive">
              <Ban className="size-4" aria-hidden />
              Suspendido
            </span>
          ) : (
            <span className="flex items-center gap-1 text-sm">
              <Clock className="size-4" aria-hidden />
              Por revisar
            </span>
          )}
        </p>
        <p className="text-sm text-muted-foreground">
          RUC {supplier.ruc} · {supplier.phone}
        </p>
      </header>

      {supplier.status === "suspended" ? (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm"
        >
          <p>
            Tu cuenta está suspendida: no puedes publicar ni editar
            publicaciones.
          </p>
          {supplier.reviewNote ? (
            <p>Observación del administrador: {supplier.reviewNote}</p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-border bg-card p-4"
          >
            <metric.icon className="size-5 text-muted-foreground" aria-hidden />
            <p className="mt-3 font-heading text-3xl font-semibold">
              {metric.value}
            </p>
            <p className="text-sm text-muted-foreground">{metric.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <ButtonLink href="/supplier/quotes">
          Ver bandeja de cotizaciones
        </ButtonLink>
        <ButtonLink href="/supplier/listings" variant="outline">
          Mis publicaciones
        </ButtonLink>
        <ButtonLink href={`/suppliers/${supplier.id}`} variant="ghost">
          Ver mi perfil público
        </ButtonLink>
      </div>
    </main>
  );
}
