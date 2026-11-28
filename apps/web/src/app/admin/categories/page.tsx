"use client";

import { useEffect, useState } from "react";

import { CategoryDialog } from "@/components/category-dialog";
import { CategoryIcon } from "@/components/category-icon";
import { SignInNotice } from "@/components/sign-in-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getAdminCategories,
  setCategoryActive,
  type AdminCategory,
} from "@/lib/admin";
import { useSession } from "@/lib/session";

type Result =
  | { failed: false; categories: AdminCategory[] }
  | { failed: true };

export default function Page() {
  const isAdmin = useSession()?.role === "admin";
  const [result, setResult] = useState<Result | null>(null);
  const [reload, setReload] = useState(0);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [toggleFailed, setToggleFailed] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    getAdminCategories().then(
      (categories) => {
        if (active) setResult({ failed: false, categories });
      },
      () => {
        if (active) setResult({ failed: true });
      }
    );
    return () => {
      active = false;
    };
  }, [isAdmin, reload]);

  const refresh = () => setReload((count) => count + 1);

  async function handleToggle({ id, active }: AdminCategory) {
    setToggleFailed(false);
    setPendingIds((ids) => [...ids, id]);
    try {
      await setCategoryActive(id, !active);
      refresh();
    } catch {
      setToggleFailed(true);
    } finally {
      setPendingIds((ids) => ids.filter((item) => item !== id));
    }
  }

  if (!isAdmin || !result || result.failed) {
    return (
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
        <h1 className="text-2xl font-semibold">Gestión de categorías</h1>
        {!isAdmin ? (
          <div className="mt-8">
            <SignInNotice as="administrador" action="gestionar las categorías" />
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

  const { categories } = result;
  const active = categories.filter((category) => category.active).length;

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Gestión de categorías</h1>
          <p className="mt-1 text-muted-foreground">
            {active} activas de {categories.length}. Una categoría desactivada
            deja de ofrecerse al publicar y de aparecer en los filtros.
          </p>
        </div>
        <CategoryDialog onSaved={refresh} />
      </div>

      {toggleFailed ? (
        <p role="alert" className="mt-8 text-sm text-destructive">
          No pudimos cambiar el estado de la categoría. Intenta de nuevo.
        </p>
      ) : null}

      <ul className="mt-8 divide-y divide-border border-y border-border">
        {categories.map((category) => (
          <li key={category.id} className="flex flex-wrap items-center gap-4 py-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted">
              <CategoryIcon
                categoryId={category.id}
                className="size-5 text-muted-foreground"
              />
            </span>

            <div className="min-w-0 flex-1">
              <p className="font-medium">{category.name}</p>
              <p className="text-sm text-muted-foreground">
                {category.kind === "product" ? "Equipos" : "Servicios"}
              </p>
            </div>

            <Badge variant={category.active ? "secondary" : "outline"}>
              {category.active ? "Activa" : "Desactivada"}
            </Badge>

            <div className="flex gap-2">
              <CategoryDialog category={category} onSaved={refresh} />
              <Button
                variant="ghost"
                size="sm"
                disabled={pendingIds.includes(category.id)}
                onClick={() => handleToggle(category)}
              >
                {category.active ? "Desactivar" : "Reactivar"}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
