"use client";

import { useEffect, useState } from "react";

import { ButtonLink } from "@/components/button-link";
import { ListingForm } from "@/components/listing-form";
import { SignInNotice } from "@/components/sign-in-notice";
import { getSupplierListing } from "@/lib/listings";
import { useSupplierId } from "@/lib/session";

type ListingEditorProps = {
  id: string;
};

type Result = { supplierId: string; id: string } & (
  | { failed: false; listing: Awaited<ReturnType<typeof getSupplierListing>> }
  | { failed: true }
);

export function ListingEditor({ id }: ListingEditorProps) {
  const supplierId = useSupplierId();
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!supplierId) return;
    let active = true;
    getSupplierListing(supplierId, id).then(
      (listing) => {
        if (active) setResult({ supplierId, id, failed: false, listing });
      },
      () => {
        if (active) setResult({ supplierId, id, failed: true });
      }
    );
    return () => {
      active = false;
    };
  }, [supplierId, id]);

  if (!supplierId) {
    return <SignInNotice as="proveedor" action="editar tus publicaciones" />;
  }

  const current =
    result?.supplierId === supplierId && result.id === id ? result : null;

  if (!current) {
    return <p className="text-muted-foreground">Cargando publicación…</p>;
  }

  if (current.failed) {
    return (
      <p role="alert" className="text-destructive">
        No pudimos cargar la publicación. Intenta de nuevo.
      </p>
    );
  }

  const { listing } = current;

  if (!listing) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <h1 className="text-2xl font-semibold">Publicación no encontrada</h1>
        <p className="text-muted-foreground">
          Esta publicación no existe o no pertenece a tu cuenta.
        </p>
        <ButtonLink href="/supplier/listings">Ver mis publicaciones</ButtonLink>
      </div>
    );
  }

  const name =
    listing.kind === "product" ? listing.product.name : listing.service.name;

  return (
    <>
      <h1 className="text-2xl font-semibold">Editar publicación</h1>
      <p className="mt-2 text-muted-foreground">
        Estás editando {name}. Los cambios se ven de inmediato en tus
        publicaciones.
      </p>

      {listing.kind === "product" ? (
        <ListingForm supplierId={supplierId} product={listing.product} />
      ) : (
        <ListingForm supplierId={supplierId} service={listing.service} />
      )}
    </>
  );
}
