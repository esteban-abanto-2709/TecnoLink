"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Scale, X } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { CategoryIcon } from "@/components/category-icon";
import { SignInNotice } from "@/components/sign-in-notice";
import { Button } from "@/components/ui/button";
import type { Product } from "@/data/types";
import { getProduct, getReviews, getSuppliers } from "@/lib/catalog";
import {
  MAX_COMPARE,
  clearCompare,
  getComparisonTable,
  toggleCompare,
  useCompare,
} from "@/lib/compare";
import { formatPrice } from "@/lib/format";
import { useClientId } from "@/lib/session";

type Row = {
  label: string;
  values: string[];
};

type Comparison = {
  products: Product[];
  rows: Row[];
};

async function loadComparison(
  comparisonId: number,
  ids: string[]
): Promise<Comparison> {
  const [table, found, suppliers, averages] = await Promise.all([
    getComparisonTable(comparisonId),
    Promise.all(ids.map((id) => getProduct(id))),
    getSuppliers(),
    Promise.all(
      ids.map(async (id) => [id, (await getReviews(id)).average] as const)
    ),
  ]);
  const ratings = new Map(averages);
  const columns = table.productIds.flatMap((id, index) => {
    const product = found.find((item) => item?.id === id);
    return product ? [{ product, index }] : [];
  });
  const products = columns.map(({ product }) => product);

  return {
    products,
    rows: [
      {
        label: "Precio",
        values: products.map((product) => formatPrice(product.price)),
      },
      { label: "Marca", values: products.map((product) => product.brand) },
      {
        label: "Proveedor",
        values: products.map(
          (product) =>
            suppliers.find((supplier) => supplier.id === product.supplierId)
              ?.name ?? "—"
        ),
      },
      {
        label: "Calificación",
        values: products.map((product) => {
          const average = ratings.get(product.id);
          return average == null ? "Sin reseñas" : `${average.toFixed(1)} de 5`;
        }),
      },
      ...table.rows.map((row) => ({
        label: row.specification,
        values: columns.map(({ index }) =>
          row.values[index] === "-" ? "—" : row.values[index]
        ),
      })),
    ],
  };
}

export default function Page() {
  const clientId = useClientId();
  const { ids, comparisonId } = useCompare(clientId);
  const idsKey = ids.join(",");
  const key = `${comparisonId}:${idsKey}`;
  const [loaded, setLoaded] = useState<{
    key: string;
    comparison: Comparison | null;
  }>();

  useEffect(() => {
    const selected = idsKey.split(",");
    if (comparisonId === null || selected.length < 2) return;
    let active = true;
    const done = (comparison: Comparison | null) => {
      if (active) {
        setLoaded({ key: `${comparisonId}:${idsKey}`, comparison });
      }
    };
    loadComparison(comparisonId, selected).then(done, () => done(null));
    return () => {
      active = false;
    };
  }, [comparisonId, idsKey]);

  if (!clientId) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        <h1 className="text-2xl font-semibold">Comparador de equipos</h1>
        <div className="mt-8">
          <SignInNotice action="comparar equipos" />
        </div>
      </main>
    );
  }

  if (ids.length < 2) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-3 px-6 py-24 text-center">
        <Scale className="size-6 text-muted-foreground" aria-hidden />
        <h1 className="text-2xl font-semibold">Comparador de equipos</h1>
        <p className="text-muted-foreground">
          {ids.length === 0
            ? `Elige hasta ${MAX_COMPARE} equipos desde el catálogo para verlos enfrentados atributo por atributo.`
            : "Falta al menos un equipo más para poder comparar."}
        </p>
        <ButtonLink href="/search?type=product">Ver equipos</ButtonLink>
      </main>
    );
  }

  const current = loaded?.key === key ? loaded : undefined;

  if (!current?.comparison) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        <h1 className="text-2xl font-semibold">Comparador de equipos</h1>
        {current ? (
          <p role="alert" className="mt-8 text-sm text-destructive">
            No pudimos cargar la comparación. Intenta de nuevo.
          </p>
        ) : (
          <p className="mt-8 text-sm text-muted-foreground">
            Cargando comparación…
          </p>
        )}
      </main>
    );
  }

  const { products, rows } = current.comparison;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Comparador de equipos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Las filas resaltadas son las que tienen diferencias entre los
            equipos.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={clearCompare}>
          Vaciar comparador
        </Button>
      </div>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-3xl border-collapse text-sm">
          <thead>
            <tr>
              <th className="w-40 border-b border-border p-3 text-left align-bottom text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Atributo
              </th>
              {products.map((product) => (
                <th
                  key={product.id}
                  className="border-b border-border p-3 text-left align-bottom"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted">
                      <CategoryIcon
                        categoryId={product.categoryId}
                        className="size-5 text-muted-foreground"
                      />
                    </span>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="size-9 sm:size-7"
                      aria-label={`Quitar ${product.name} del comparador`}
                      onClick={() =>
                        toggleCompare(clientId, product.id).catch(() => {})
                      }
                    >
                      <X />
                    </Button>
                  </div>
                  <Link
                    href={`/products/${product.id}`}
                    className="mt-2 block font-medium hover:text-primary"
                  >
                    {product.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => {
              const differs = new Set(row.values).size > 1;
              return (
                <tr
                  key={row.label}
                  className={differs ? "bg-secondary/40" : undefined}
                >
                  <th
                    scope="row"
                    className="border-b border-border p-3 text-left font-medium text-muted-foreground"
                  >
                    {row.label}
                  </th>
                  {row.values.map((value, index) => (
                    <td
                      key={products[index].id}
                      className="border-b border-border p-3 align-top"
                    >
                      {value}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
