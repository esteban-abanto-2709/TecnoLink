"use client";

import { CircleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function Error({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-16 text-center">
      <CircleAlert
        className="mx-auto size-10 text-muted-foreground"
        aria-hidden
      />
      <h1 className="mt-4 text-2xl font-semibold">
        No pudimos cargar esta página
      </h1>
      <p className="mt-2 text-muted-foreground">
        Puede que el servidor no esté respondiendo. Intenta de nuevo en unos
        segundos.
      </p>
      <Button className="mt-6" onClick={() => retry()}>
        Reintentar
      </Button>
    </main>
  );
}
