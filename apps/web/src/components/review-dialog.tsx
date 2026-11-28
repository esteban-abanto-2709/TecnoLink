"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Star } from "lucide-react";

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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import { getReviews } from "@/lib/catalog";
import { REVIEW_POINTS } from "@/lib/points";
import { publishReview } from "@/lib/reviews";
import { useClientId } from "@/lib/session";
import { cn } from "@/lib/utils";

type ReviewDialogProps = {
  targetId: string;
  targetName: string;
};

function errorMessage(error: unknown, targetName: string): string {
  const status = error instanceof ApiError ? error.status : null;
  if (status === 409) return `Ya publicaste una reseña de ${targetName}.`;
  if (status === 400) return "Revisa la calificación y el comentario.";
  if (status === 0) {
    return "No pudimos conectar con el servidor. Intenta de nuevo.";
  }
  return "No pudimos publicar la reseña. Intenta de nuevo.";
}

export function ReviewDialog({ targetId, targetName }: ReviewDialogProps) {
  const clientId = useClientId();
  const [check, setCheck] = useState<{
    clientId: string;
    reviewed: boolean;
  } | null>(null);
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!clientId) return;
    getReviews(targetId)
      .then(({ reviews }) =>
        reviews.some((review) => review.clientId === clientId)
      )
      .catch(() => false)
      .then((reviewed) => setCheck({ clientId, reviewed }));
  }, [clientId, targetId]);

  if (!clientId) {
    return (
      <span className="text-sm text-muted-foreground">
        <Link
          href="/login"
          className="text-primary underline-offset-4 hover:underline"
        >
          Inicia sesión
        </Link>{" "}
        como cliente para reseñar
      </span>
    );
  }

  if (check?.clientId !== clientId) return null;

  if (check.reviewed) {
    return (
      <span className="text-sm text-muted-foreground">
        Reseña registrada · +{REVIEW_POINTS} puntos
      </span>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!clientId) return;

    if (comment.trim().length < 10) {
      setError("Escribe al menos 10 caracteres para que la reseña sirva.");
      return;
    }

    setError("");
    setPending(true);
    try {
      await publishReview({
        clientId,
        targetId,
        rating,
        comment: comment.trim(),
      });
      setCheck({ clientId, reviewed: true });
      setComment("");
      setOpen(false);
    } catch (error) {
      setError(errorMessage(error, targetName));
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm">
            Dejar reseña
          </Button>
        }
      />

      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Reseñar {targetName}</DialogTitle>
            <DialogDescription>
              Cuenta cómo te fue con la compra. Tu reseña queda asociada a este
              pedido y te suma {REVIEW_POINTS} puntos.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Calificación</legend>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} de 5 estrellas`}
                    aria-pressed={rating === value}
                    onClick={() => setRating(value)}
                    className="rounded-md p-1 hover:bg-muted"
                  >
                    <Star
                      className={cn(
                        "size-6",
                        value <= rating
                          ? "fill-accent text-accent"
                          : "text-border"
                      )}
                    />
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="space-y-2">
              <Label htmlFor={`comment-${targetId}`}>Comentario</Label>
              <Textarea
                id={`comment-${targetId}`}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Qué te pareció el equipo o el servicio, y cómo fue la atención del proveedor."
                rows={4}
              />
            </div>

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
              {pending ? "Publicando…" : "Publicar reseña"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
