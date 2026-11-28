"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { CategoryKind } from "@/data/types";
import { createCategory, renameCategory } from "@/lib/admin";
import { ApiError } from "@/lib/api";

type CategoryDialogProps = {
  category?: { id: string; name: string; kind: CategoryKind };
  onSaved: () => void;
};

function errorMessage(status: number | undefined) {
  if (status === 400) return "Ya existe una categoría con ese nombre.";
  if (status === 0) {
    return "No pudimos conectar con el servidor. Intenta de nuevo.";
  }
  return "No pudimos guardar la categoría. Intenta de nuevo.";
}

export function CategoryDialog({ category, onSaved }: CategoryDialogProps) {
  const isEdit = category !== undefined;
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<CategoryKind>(category?.kind ?? "product");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();

    if (name.length < 3) {
      setError("El nombre necesita al menos 3 caracteres.");
      return;
    }

    setError("");
    setPending(true);
    try {
      if (isEdit) {
        await renameCategory(category.id, name);
      } else {
        await createCategory(name, kind);
      }
      setOpen(false);
      onSaved();
    } catch (cause) {
      setError(
        errorMessage(cause instanceof ApiError ? cause.status : undefined)
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          isEdit ? (
            <Button variant="outline" size="sm">
              Editar
            </Button>
          ) : (
            <Button>
              <Plus />
              Nueva categoría
            </Button>
          )
        }
      />

      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEdit ? "Editar categoría" : "Nueva categoría"}
            </DialogTitle>
            <DialogDescription>
              Las categorías organizan el catálogo y alimentan los filtros de
              búsqueda.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor={`name-${category?.id ?? "new"}`}>Nombre</Label>
              <Input
                id={`name-${category?.id ?? "new"}`}
                name="name"
                required
                defaultValue={category?.name}
                placeholder="Tablets"
              />
            </div>

            {isEdit ? null : (
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Agrupa</legend>
                <RadioGroup
                  value={kind}
                  onValueChange={(value) => setKind(value as CategoryKind)}
                  className="gap-2"
                >
                  <Label className="flex items-center gap-3 rounded-lg border border-border p-3">
                    <RadioGroupItem value="product" />
                    Equipos
                  </Label>
                  <Label className="flex items-center gap-3 rounded-lg border border-border p-3">
                    <RadioGroupItem value="service" />
                    Servicios
                  </Label>
                </RadioGroup>
              </fieldset>
            )}

            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="ghost">
                  Cancelar
                </Button>
              }
            />
            <Button type="submit" disabled={pending}>
              {pending ? "Guardando…" : isEdit ? "Guardar" : "Crear"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
