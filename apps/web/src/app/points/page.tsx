"use client";

import { useEffect, useState } from "react";
import { Check, Gift } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { SignInNotice } from "@/components/sign-in-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Benefit } from "@/data/types";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import {
  REVIEW_POINTS,
  getBenefits,
  getPoints,
  redeemBenefit,
  type PointsSummary,
} from "@/lib/points";
import { useClientId } from "@/lib/session";

type Result = { clientId: string } & (
  | { failed: false; summary: PointsSummary; benefits: Benefit[] }
  | { failed: true }
);

function redeemErrorMessage(error: unknown, benefit: Benefit): string {
  const status = error instanceof ApiError ? error.status : null;
  if (status === 400) {
    return `No pudimos canjear ${benefit.name}: tu saldo no alcanza o ya lo canjeaste.`;
  }
  if (status === 0) {
    return "No pudimos conectar con el servidor. Intenta de nuevo.";
  }
  return "No pudimos canjear el beneficio. Intenta de nuevo.";
}

export default function Page() {
  const clientId = useClientId();
  const [result, setResult] = useState<Result | null>(null);
  const [redeeming, setRedeeming] = useState<string | null>(null);
  const [redeemError, setRedeemError] = useState<{
    clientId: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!clientId) return;
    let active = true;
    Promise.all([getPoints(clientId), getBenefits()]).then(
      ([summary, benefits]) => {
        if (active) {
          setResult({ clientId, failed: false, summary, benefits });
        }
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
        <h1 className="text-2xl font-semibold">Mis puntos</h1>
        {!clientId ? (
          <div className="mt-8">
            <SignInNotice action="ver tus puntos" />
          </div>
        ) : current?.failed ? (
          <p role="alert" className="mt-8 text-destructive">
            No pudimos cargar tus puntos. Intenta de nuevo.
          </p>
        ) : (
          <p className="mt-8 text-muted-foreground">Cargando puntos…</p>
        )}
      </main>
    );
  }

  const { benefits } = current;
  const { movements, balance, usedBenefits } = current.summary;

  const available = benefits.filter(
    (benefit) => !usedBenefits.includes(benefit.id)
  );
  const used = benefits.filter((benefit) => usedBenefits.includes(benefit.id));

  async function redeem(clientId: string, benefit: Benefit) {
    setRedeeming(benefit.id);
    setRedeemError(null);
    try {
      await redeemBenefit(clientId, benefit.id);
    } catch (error) {
      setRedeemError({
        clientId,
        message: redeemErrorMessage(error, benefit),
      });
      setRedeeming(null);
      return;
    }
    try {
      const summary = await getPoints(clientId);
      setResult((previous) =>
        previous?.clientId === clientId && !previous.failed
          ? { ...previous, summary }
          : previous
      );
    } catch {
      setResult((previous) =>
        previous?.clientId === clientId
          ? { clientId, failed: true }
          : previous
      );
    }
    setRedeeming(null);
  }

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="text-2xl font-semibold">Mis puntos</h1>

      <div className="mt-6 rounded-xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">Saldo disponible</p>
        <p className="font-heading text-4xl font-semibold">{balance}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Ganas 1 punto por cada S/ 10 de compra y {REVIEW_POINTS} puntos por
          cada reseña que publiques. Los puntos no vencen mientras tu cuenta
          esté activa.
        </p>
      </div>

      <section className="mt-10 space-y-5">
        <h2 className="text-xl font-semibold">Beneficios disponibles</h2>

        {redeemError?.clientId === clientId ? (
          <p role="alert" className="text-sm text-destructive">
            {redeemError.message}
          </p>
        ) : null}

        <ul className="grid gap-4 sm:grid-cols-2">
          {available.map((benefit) => {
            const affordable = balance >= benefit.cost;

            return (
              <li
                key={benefit.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
              >
                <Gift className="size-5 text-muted-foreground" aria-hidden />
                <div className="space-y-1">
                  <h3 className="font-medium">{benefit.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                  <span className="text-sm font-medium">
                    {benefit.cost} puntos
                  </span>
                  <Button
                    size="sm"
                    disabled={!affordable || redeeming !== null}
                    title={
                      affordable
                        ? undefined
                        : `Te faltan ${benefit.cost - balance} puntos`
                    }
                    onClick={() => redeem(clientId, benefit)}
                  >
                    {redeeming === benefit.id ? "Canjeando…" : "Canjear"}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {used.length > 0 ? (
        <section className="mt-10 space-y-5">
          <h2 className="text-xl font-semibold">Beneficios ya usados</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {used.map((benefit) => (
              <li
                key={benefit.id}
                className="rounded-xl border border-dashed border-border p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="font-medium text-muted-foreground">
                      {benefit.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {benefit.cost} puntos
                    </p>
                  </div>
                  <Badge variant="outline">
                    <Check />
                    Usado
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-10 space-y-5">
        <h2 className="text-xl font-semibold">Movimientos</h2>

        <ul className="divide-y divide-border border-y border-border">
          {movements.map((movement) => (
            <li
              key={movement.id}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-sm">{movement.description}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(movement.date)}
                </p>
              </div>
              <span
                className={
                  movement.points < 0
                    ? "font-medium text-muted-foreground"
                    : "font-medium text-primary"
                }
              >
                {movement.points > 0 ? "+" : ""}
                {movement.points}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-8">
        <ButtonLink href="/search" variant="outline">
          Seguir sumando puntos
        </ButtonLink>
      </div>
    </main>
  );
}
