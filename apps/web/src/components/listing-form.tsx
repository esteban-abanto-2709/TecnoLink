"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CircleCheckBig, Plus, X } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Category, Service, ServicePricing } from "@/data/types";
import { ApiError } from "@/lib/api";
import { getCategories } from "@/lib/catalog";
import {
  editProduct,
  editService,
  publishProduct,
  publishService,
  type ListingSpec,
  type SupplierProduct,
} from "@/lib/listings";

const pricingOptions: { id: ServicePricing; label: string }[] = [
  { id: "fixed", label: "Precio cerrado" },
  { id: "from", label: "Precio base (desde)" },
  { id: "hourly", label: "Por hora" },
];

const MAX_SPECS = 30;

const emptySpec: ListingSpec = { name: "", value: "", unit: "" };

const specFields: {
  key: keyof ListingSpec;
  label: string;
  placeholder: string;
}[] = [
  { key: "name", label: "Nombre", placeholder: "Memoria RAM" },
  { key: "value", label: "Valor", placeholder: "16" },
  { key: "unit", label: "Unidad", placeholder: "GB" },
];

const connectionError =
  "No pudimos conectar con el servidor. Intenta de nuevo.";

function saveError(error: unknown): string {
  const status = error instanceof ApiError ? error.status : undefined;
  if (status === 400) {
    return "No pudimos guardar la publicación. Revisa los datos; una cuenta suspendida no puede publicar.";
  }
  if (status === 404) {
    return "Esta publicación no existe o no pertenece a tu cuenta.";
  }
  if (status === 0) return connectionError;
  return "No pudimos guardar la publicación. Intenta de nuevo.";
}

type ListingFormProps = {
  supplierId: string;
  product?: SupplierProduct;
  service?: Service;
};

export function ListingForm({
  supplierId,
  product,
  service,
}: ListingFormProps) {
  const existing = product ?? service;
  const isEdit = existing !== undefined;

  const [kind, setKind] = useState<"product" | "service">(
    service ? "service" : "product"
  );
  const [categoryId, setCategoryId] = useState(existing?.categoryId ?? "");
  const [pricing, setPricing] = useState<ServicePricing>(
    service?.pricing ?? "fixed"
  );
  const [specs, setSpecs] = useState<ListingSpec[]>(
    product?.specs ?? [emptySpec]
  );
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<{ id: string; name: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getCategories().then(
      (loaded) => {
        if (active) setCategories(loaded);
      },
      () => {
        if (active) setError(connectionError);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const available = (categories ?? []).filter(
    (category) => category.kind === kind
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const price = Number(data.get("price") ?? 0);
    const description = String(data.get("description") ?? "").trim();
    const brand = String(data.get("brand") ?? "").trim();
    const coverage = String(data.get("coverage") ?? "").trim();

    if (categoryId === "") {
      setError("Elige una categoría para que aparezca en las búsquedas.");
      return;
    }

    if (description.length < 20) {
      setError("La descripción necesita al menos 20 caracteres.");
      return;
    }

    if (kind === "product" && brand === "") {
      setError("Indica la marca del equipo.");
      return;
    }

    const stock = Number(data.get("stock"));
    if (
      kind === "product" &&
      (!Number.isInteger(stock) || stock < 0 || stock > 9999)
    ) {
      setError("El stock tiene que ser un número entero entre 0 y 9999.");
      return;
    }

    if (kind === "service" && coverage === "") {
      setError("Indica la zona de cobertura del servicio.");
      return;
    }

    const filledSpecs = specs
      .map((spec) => ({
        name: spec.name.trim(),
        value: spec.value.trim(),
        unit: spec.unit.trim(),
      }))
      .filter((spec) => spec.name !== "" || spec.value !== "");

    if (kind === "product") {
      if (filledSpecs.some((spec) => spec.name === "" || spec.value === "")) {
        setError("Completa el nombre y el valor de cada especificación.");
        return;
      }

      const names = new Set(filledSpecs.map((spec) => spec.name.toLowerCase()));
      if (names.size !== filledSpecs.length) {
        setError("No repitas el nombre de una especificación.");
        return;
      }
    }

    setError("");
    setSaving(true);

    const productInput = {
      name,
      brand,
      price,
      stock,
      description,
      specs: filledSpecs,
    };
    const serviceInput = { name, price, pricing, description, coverage };

    try {
      let request: Promise<{ id: string }>;
      if (kind === "product") {
        request = existing
          ? editProduct(supplierId, existing.id, productInput)
          : publishProduct(supplierId, { ...productInput, categoryId });
      } else {
        request = existing
          ? editService(supplierId, existing.id, serviceInput)
          : publishService(supplierId, { ...serviceInput, categoryId });
      }
      const { id } = await request;
      setSaved({ id, name });
    } catch (caught) {
      setError(saveError(caught));
    } finally {
      setSaving(false);
    }
  }

  function changeSpec(index: number, key: keyof ListingSpec, value: string) {
    setSpecs(
      specs.map((spec, position) =>
        position === index ? { ...spec, [key]: value } : spec
      )
    );
  }

  if (saved) {
    return (
      <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
        <CircleCheckBig className="size-8 text-primary" aria-hidden />
        <h2 className="text-xl font-semibold">
          {isEdit ? "Cambios guardados" : "Publicación creada"}
        </h2>
        <p className="max-w-md text-muted-foreground">
          {saved.name} ya{" "}
          {isEdit ? "muestra la información actualizada" : "aparece"} en tus
          publicaciones.
        </p>
        <ButtonLink href="/supplier/listings">Ver mis publicaciones</ButtonLink>
        {isEdit ? null : (
          <ButtonLink href={`/${kind}s/${saved.id}`} variant="outline">
            Ver ficha pública
          </ButtonLink>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 max-w-xl space-y-6">
      {isEdit ? null : (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Qué vas a publicar</legend>
          <RadioGroup
            value={kind}
            onValueChange={(value) => {
              setKind(value as "product" | "service");
              setCategoryId("");
            }}
            className="gap-2"
          >
            <Label className="flex items-center gap-3 rounded-lg border border-border p-3">
              <RadioGroupItem value="product" />
              Un equipo
            </Label>
            <Label className="flex items-center gap-3 rounded-lg border border-border p-3">
              <RadioGroupItem value="service" />
              Un servicio
            </Label>
          </RadioGroup>
        </fieldset>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Nombre</Label>
        <Input
          id="name"
          name="name"
          required
          defaultValue={existing?.name}
          placeholder={
            kind === "product"
              ? "Laptop HP Pavilion 14"
              : "Mantenimiento preventivo de laptop"
          }
        />
      </div>

      {kind === "product" ? (
        <div className="space-y-2">
          <Label htmlFor="brand">Marca</Label>
          <Input id="brand" name="brand" defaultValue={product?.brand} />
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="category">Categoría</Label>
        <Select
          value={categoryId}
          onValueChange={(value) => setCategoryId(value ?? "")}
          disabled={categories === null}
        >
          <SelectTrigger id="category">
            <SelectValue placeholder="Elige una categoría" />
          </SelectTrigger>
          <SelectContent>
            {available.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="price">Precio (S/)</Label>
        <Input
          id="price"
          name="price"
          type="number"
          min={1}
          step={1}
          required
          defaultValue={existing?.price}
          className="max-w-40"
        />
      </div>

      {kind === "product" ? (
        <div className="space-y-2">
          <Label htmlFor="stock">Stock (unidades)</Label>
          <Input
            id="stock"
            name="stock"
            type="number"
            step={1}
            required
            defaultValue={product?.stock}
            className="max-w-40"
          />
        </div>
      ) : null}

      {kind === "service" ? (
        <>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Modalidad de cobro</legend>
            <RadioGroup
              value={pricing}
              onValueChange={(value) => setPricing(value as ServicePricing)}
              className="gap-2"
            >
              {pricingOptions.map((option) => (
                <Label
                  key={option.id}
                  className="flex items-center gap-3 rounded-lg border border-border p-3"
                >
                  <RadioGroupItem value={option.id} />
                  {option.label}
                </Label>
              ))}
            </RadioGroup>
          </fieldset>

          <div className="space-y-2">
            <Label htmlFor="coverage">Zona de cobertura</Label>
            <Input
              id="coverage"
              name="coverage"
              defaultValue={service?.coverage}
              placeholder="Lima Metropolitana"
            />
          </div>
        </>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="description">Descripción</Label>
        <Textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={existing?.description}
          placeholder="Qué incluye, para quién sirve y qué lo diferencia."
        />
      </div>

      {kind === "product" ? (
        <fieldset className="space-y-3">
          <legend className="mb-2 text-sm font-medium">Especificaciones</legend>
          {specs.map((spec, index) => (
            <div key={index} className="flex items-end gap-2">
              {specFields.map((field) => (
                <Label
                  key={field.key}
                  className="min-w-0 flex-1 flex-col items-start"
                >
                  {field.label}
                  <Input
                    value={spec[field.key]}
                    placeholder={field.placeholder}
                    onChange={(event) =>
                      changeSpec(index, field.key, event.target.value)
                    }
                  />
                </Label>
              ))}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Quitar especificación"
                onClick={() =>
                  setSpecs(specs.filter((_, position) => position !== index))
                }
              >
                <X />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={specs.length >= MAX_SPECS}
            onClick={() => setSpecs([...specs, emptySpec])}
          >
            <Plus />
            Agregar especificación
          </Button>
        </fieldset>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Guardando…" : isEdit ? "Guardar cambios" : "Publicar"}
        </Button>
        <ButtonLink href="/supplier/listings" variant="ghost">
          Cancelar
        </ButtonLink>
      </div>
    </form>
  );
}
