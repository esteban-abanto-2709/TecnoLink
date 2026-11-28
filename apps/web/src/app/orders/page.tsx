"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Package } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { ReviewDialog } from "@/components/review-dialog";
import { SignInNotice } from "@/components/sign-in-notice";
import type { CatalogItem } from "@/data/types";
import { searchCatalog } from "@/lib/catalog";
import { formatDate, formatPrice } from "@/lib/format";
import { getClientOrders, type ClientOrder } from "@/lib/orders";
import { useClientId } from "@/lib/session";

type Result = { clientId: string } & (
  | { failed: false; orders: ClientOrder[]; items: CatalogItem[] }
  | { failed: true }
);

export default function Page() {
  const clientId = useClientId();
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!clientId) return;
    let active = true;
    Promise.all([getClientOrders(clientId), searchCatalog({})]).then(
      ([orders, items]) => {
        if (active) setResult({ clientId, failed: false, orders, items });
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
        <h1 className="text-2xl font-semibold">Mis compras</h1>
        {!clientId ? (
          <div className="mt-8">
            <SignInNotice action="ver tus compras" />
          </div>
        ) : current?.failed ? (
          <p role="alert" className="mt-8 text-destructive">
            No pudimos cargar tus compras. Intenta de nuevo.
          </p>
        ) : (
          <p className="mt-8 text-muted-foreground">Cargando compras…</p>
        )}
      </main>
    );
  }

  const { orders, items } = current;

  if (orders.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-3 px-6 py-24 text-center">
        <Package className="size-6 text-muted-foreground" aria-hidden />
        <h1 className="text-2xl font-semibold">Todavía no tienes compras</h1>
        <p className="text-muted-foreground">
          Cuando completes una compra la vas a encontrar acá, con la opción de
          reseñar lo que recibiste.
        </p>
        <ButtonLink href="/search">Ver el catálogo</ButtonLink>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="text-2xl font-semibold">Mis compras</h1>
      <p className="mt-2 text-muted-foreground">
        Solo puedes reseñar equipos y servicios que aparezcan en esta lista.
      </p>

      <div className="mt-8 space-y-6">
        {orders.map((order) => (
          <article
            key={order.id}
            className="rounded-xl border border-border bg-card"
          >
            <header className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border p-4">
              <div>
                <h2 className="font-medium">Pedido {order.id}</h2>
                <p className="text-sm text-muted-foreground">
                  {formatDate(order.date)} · {order.pointsEarned} puntos ganados
                </p>
              </div>
              <span className="font-heading text-lg font-semibold">
                {formatPrice(order.total)}
              </span>
            </header>

            <ul className="divide-y divide-border">
              {order.lines.map((line) => {
                const item = items.find(({ id }) => id === line.itemId);

                return (
                  <li
                    key={line.itemId}
                    className="flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div className="min-w-0">
                      {item ? (
                        <Link
                          href={`/${item.kind}s/${item.id}`}
                          className="font-medium hover:text-primary"
                        >
                          {line.name}
                        </Link>
                      ) : (
                        <p className="font-medium">{line.name}</p>
                      )}
                      <p className="text-sm text-muted-foreground">
                        {line.quantity} × {formatPrice(line.price)}
                      </p>
                    </div>

                    <ReviewDialog
                      targetId={line.itemId}
                      targetName={line.name}
                    />
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>
    </main>
  );
}
