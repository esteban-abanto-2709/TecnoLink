"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Scale } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MAX_COMPARE, toggleCompare, useCompare } from "@/lib/compare";
import { useClientId } from "@/lib/session";

type CompareToggleProps = {
  productId: string;
  label?: string;
};

export function CompareToggle({ productId, label }: CompareToggleProps) {
  const router = useRouter();
  const clientId = useClientId();
  const { ids, isFull } = useCompare(clientId);
  const [pending, setPending] = useState(false);
  const selected = ids.includes(productId);
  const full = isFull && !selected;
  const disabled = full || pending;

  async function toggle() {
    if (!clientId) {
      router.push("/login");
      return;
    }
    setPending(true);
    try {
      await toggleCompare(clientId, productId);
    } catch {
    } finally {
      setPending(false);
    }
  }

  const title = full
    ? `Ya estás comparando ${MAX_COMPARE} equipos`
    : selected
      ? "Quitar del comparador"
      : "Agregar al comparador";

  if (!label) {
    return (
      <Button
        variant={selected ? "default" : "outline"}
        size="icon-sm"
        aria-label={title}
        title={title}
        disabled={disabled}
        onClick={toggle}
      >
        {selected ? <Check /> : <Scale />}
      </Button>
    );
  }

  return (
    <Button
      variant={selected ? "secondary" : "outline"}
      disabled={disabled}
      title={full ? title : undefined}
      onClick={toggle}
    >
      {selected ? <Check /> : <Scale />}
      {selected ? "En el comparador" : label}
    </Button>
  );
}
