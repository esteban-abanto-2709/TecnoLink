"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pencil, Plus } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { CategoryIcon } from "@/components/category-icon";
import { SignInNotice } from "@/components/sign-in-notice";
import { Badge } from "@/components/ui/badge";
import type { Category } from "@/data/types";
import { getCategories } from "@/lib/catalog";
import { formatPrice, formatServicePrice } from "@/lib/format";
import { getSupplierListings } from "@/lib/listings";
import { useSupplierId } from "@/lib/session";

type Result = { supplierId: string } & (
  | {
      failed: false;
      listings: Awaited<ReturnType<typeof getSupplierListings>>;
      categories: Category[];
    }
  | { failed: true }
);

export default function Page() {
  const supplierId = useSupplierId();
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!supplierId) return;
    let active = true;
    Promise.all([getSupplierListings(supplierId), getCategories()]).then(
      ([listings, categories]) => {
        if (active) {
          setResult({ supplierId, failed: false, listings, categories });
        }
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
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
        <h1 className="text-2xl font-semibold">Mis publicaciones</h1>
        {!supplierId ? (
          <div className="mt-8">
            <SignInNotice as="proveedor" action="ver tus publicaciones" />
          </div>
        ) : current?.failed ? (
          <p role="alert" className="mt-8 text-destructive">
            No pudimos cargar tus publicaciones. Intenta de nuevo.
          </p>
        ) : (
          <p className="mt-8 text-muted-foreground">Cargando publicaciones…</p>
        )}
      </main>
    );
  }

  const {
    listings: { products, services },
    categories,
  } = current;

  const rows = [
    ...products.map((product) => ({
      id: product.id,
      name: product.name,
      categoryId: product.categoryId,
      price: formatPrice(product.price),
      kind: "Equipo",
      publicHref: `/products/${product.id}`,
      status: product.status,
    })),
    ...services.map((service) => ({
      id: service.id,
      name: service.name,
      categoryId: service.categoryId,
      price: formatServicePrice(service.price, service.pricing),
      kind: "Servicio",
      publicHref: `/services/${service.id}`,
      status: service.status,
    })),
  ];

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Mis publicaciones</h1>
          <p className="mt-1 text-muted-foreground">
            {rows.length}{" "}
            {rows.length === 1 ? "publicación." : "publicaciones."}
          </p>
        </div>
        <ButtonLink href="/supplier/listings/new">
          <Plus />
          Publicar
        </ButtonLink>
      </div>

      <ul className="mt-8 divide-y divide-border border-y border-border">
        {rows.map((row) => {
          const category = categories.find(({ id }) => id === row.categoryId);

          return (
            <li
              key={row.id}
              className="flex flex-wrap items-center gap-4 py-4"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-muted">
                <CategoryIcon
                  categoryId={row.categoryId}
                  className="size-5 text-muted-foreground"
                />
              </span>

              <div className="min-w-0 flex-1">
                <Link
                  href={`/supplier/listings/${row.id}`}
                  className="font-medium hover:text-primary"
                >
                  {row.name}
                </Link>
                <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <Badge variant="outline">{row.kind}</Badge>
                  {category?.name}
                </p>
              </div>

              <span className="font-medium">{row.price}</span>

              {row.status === "ACTIVE" ? (
                <ButtonLink href={row.publicHref} variant="ghost" size="sm">
                  Ver ficha
                </ButtonLink>
              ) : null}

              <ButtonLink
                href={`/supplier/listings/${row.id}`}
                variant="outline"
                size="sm"
              >
                <Pencil />
                Editar
              </ButtonLink>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
