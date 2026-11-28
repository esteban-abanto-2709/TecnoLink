"use client";

import { useEffect, useState } from "react";
import { LayoutGrid, Package, Store } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { SignInNotice } from "@/components/sign-in-notice";
import {
  getAdminCategories,
  getAdminSuppliers,
  type AdminCategory,
  type AdminSupplier,
} from "@/lib/admin";
import { searchCatalog } from "@/lib/catalog";
import { useSession } from "@/lib/session";

type Result =
  | {
      failed: false;
      categories: AdminCategory[];
      suppliers: AdminSupplier[];
      listings: number;
    }
  | { failed: true };

export default function Page() {
  const isAdmin = useSession()?.role === "admin";
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    Promise.all([
      getAdminCategories(),
      getAdminSuppliers(),
      searchCatalog({}),
    ]).then(
      ([categories, suppliers, items]) => {
        if (active) {
          setResult({
            failed: false,
            categories,
            suppliers,
            listings: items.length,
          });
        }
      },
      () => {
        if (active) setResult({ failed: true });
      }
    );
    return () => {
      active = false;
    };
  }, [isAdmin]);

  if (!isAdmin || !result || result.failed) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        <h1 className="text-2xl font-semibold">Panel de administración</h1>
        {!isAdmin ? (
          <div className="mt-8">
            <SignInNotice
              as="administrador"
              action="ver el panel de administración"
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

  const { categories, suppliers, listings } = result;
  const activeCategories = categories.filter((category) => category.active);
  const pending = suppliers.filter((supplier) => supplier.status === "pending");

  const metrics = [
    {
      label: "Categorías activas",
      value: `${activeCategories.length} de ${categories.length}`,
      icon: LayoutGrid,
    },
    {
      label: "Proveedores por revisar",
      value: `${pending.length} de ${suppliers.length}`,
      icon: Store,
    },
    {
      label: "Publicaciones en el catálogo",
      value: listings,
      icon: Package,
    },
  ];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <h1 className="text-2xl font-semibold">Panel de administración</h1>
      <p className="mt-2 text-muted-foreground">
        Supervisión del catálogo y de los proveedores de la plataforma.
      </p>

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
        <ButtonLink href="/admin/categories">Gestionar categorías</ButtonLink>
        <ButtonLink href="/admin/suppliers" variant="outline">
          Revisar proveedores
        </ButtonLink>
      </div>
    </main>
  );
}
