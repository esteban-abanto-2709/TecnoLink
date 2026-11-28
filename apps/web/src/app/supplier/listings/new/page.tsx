"use client";

import { ListingForm } from "@/components/listing-form";
import { SignInNotice } from "@/components/sign-in-notice";
import { useSupplierId } from "@/lib/session";

export default function Page() {
  const supplierId = useSupplierId();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <h1 className="text-2xl font-semibold">Publicar producto o servicio</h1>
      <p className="mt-2 text-muted-foreground">
        Los datos que cargues son los que el cliente usa para comparar. Sé
        específico con el precio y la descripción.
      </p>

      {supplierId ? (
        <ListingForm key={supplierId} supplierId={supplierId} />
      ) : (
        <div className="mt-8">
          <SignInNotice as="proveedor" action="publicar" />
        </div>
      )}
    </main>
  );
}
