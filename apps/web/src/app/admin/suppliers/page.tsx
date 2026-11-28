"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";

import { SignInNotice } from "@/components/sign-in-notice";
import { SupplierReviewDialog } from "@/components/supplier-review-dialog";
import { Badge } from "@/components/ui/badge";
import {
  getAdminSuppliers,
  supplierStatusLabels,
  type AdminSupplier,
} from "@/lib/admin";
import type { SupplierStatus } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { useSession } from "@/lib/session";

const statusVariants: Record<
  SupplierStatus,
  "default" | "secondary" | "destructive"
> = {
  verified: "default",
  pending: "secondary",
  suspended: "destructive",
};

type Result =
  | { failed: false; suppliers: AdminSupplier[] }
  | { failed: true };

export default function Page() {
  const isAdmin = useSession()?.role === "admin";
  const [result, setResult] = useState<Result | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    getAdminSuppliers().then(
      (suppliers) => {
        if (active) setResult({ failed: false, suppliers });
      },
      () => {
        if (active) setResult({ failed: true });
      }
    );
    return () => {
      active = false;
    };
  }, [isAdmin, reload]);

  if (!isAdmin || !result || result.failed) {
    return (
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
        <h1 className="text-2xl font-semibold">Gestión de proveedores</h1>
        {!isAdmin ? (
          <div className="mt-8">
            <SignInNotice
              as="administrador"
              action="revisar a los proveedores"
            />
          </div>
        ) : result?.failed ? (
          <p role="alert" className="mt-8 text-destructive">
            No pudimos cargar los datos. Intenta de nuevo.
          </p>
        ) : (
          <p className="mt-8 text-muted-foreground">Cargando…</p>
        )}
      </main>
    );
  }

  const { suppliers } = result;
  const pending = suppliers.filter(
    (supplier) => supplier.status === "pending"
  ).length;

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="text-2xl font-semibold">Gestión de proveedores</h1>
      <p className="mt-1 text-muted-foreground">
        {suppliers.length} registrados
        {pending > 0 ? `, ${pending} por revisar` : ""}.
      </p>

      <ul className="mt-8 space-y-4">
        {suppliers.map((supplier) => (
          <li
            key={supplier.id}
            className="rounded-xl border border-border bg-card p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <Link
                  href={`/suppliers/${supplier.id}`}
                  className="font-medium hover:text-primary"
                >
                  {supplier.name}
                </Link>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="size-3.5" aria-hidden />
                  {supplier.district} · Desde {supplier.since}
                </p>
                <p className="text-sm text-muted-foreground">
                  RUC {supplier.ruc} · {supplier.phone}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Badge variant={statusVariants[supplier.status]}>
                  {supplierStatusLabels[supplier.status]}
                </Badge>
                <SupplierReviewDialog
                  supplierId={supplier.id}
                  supplierName={supplier.name}
                  status={supplier.status}
                  note={supplier.reviewNote}
                  onReviewed={() => setReload((count) => count + 1)}
                />
              </div>
            </div>

            <p className="mt-3 text-sm text-muted-foreground">
              {supplier.description}
            </p>

            {supplier.reviewNote ? (
              <div className="mt-3 rounded-lg border border-border bg-secondary/30 p-3">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Última observación
                  {supplier.reviewedOn
                    ? ` · ${formatDate(supplier.reviewedOn)}`
                    : ""}
                </h2>
                <p className="mt-1 text-sm">{supplier.reviewNote}</p>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </main>
  );
}
