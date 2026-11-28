"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/password-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api";
import {
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
  roleHome,
  signInWithPassword,
  type Role,
} from "@/lib/session";

const demoButtons: { role: Role; label: string }[] = [
  { role: "client", label: "Entrar como cliente demo" },
  { role: "supplier", label: "Entrar como proveedor demo" },
  { role: "admin", label: "Entrar como admin demo" },
];

function errorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 401) {
    return "Correo o contraseña incorrectos.";
  }
  if (error instanceof ApiError && error.status === 0) {
    return "No pudimos conectar con el servidor. Intenta de nuevo.";
  }
  return "No pudimos iniciar sesión. Intenta de nuevo.";
}

export default function Page() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function enter(email: string, password: string) {
    setError("");
    setPending(true);
    try {
      const session = await signInWithPassword(email, password);
      router.push(roleHome[session.role]);
    } catch (cause) {
      setError(errorMessage(cause));
      setPending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    enter(String(data.get("email") ?? ""), String(data.get("password") ?? ""));
  }

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-16">
      <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
      <p className="mt-2 text-muted-foreground">
        Accede a tus compras, cotizaciones y puntos de fidelización.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="nombre@correo.com"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Contraseña</Label>
          <PasswordInput
            id="password"
            name="password"
            required
            minLength={8}
            autoComplete="current-password"
          />
          <p className="text-xs text-muted-foreground">Mínimo 8 caracteres.</p>
        </div>

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Ingresando…" : "Ingresar"}
        </Button>
      </form>

      <div className="mt-8 space-y-3">
        <p className="text-sm text-muted-foreground">
          ¿Solo quieres recorrer la plataforma? Entra con una cuenta de prueba:
        </p>
        {demoButtons.map((demo) => (
          <Button
            key={demo.role}
            variant="outline"
            className="w-full"
            disabled={pending}
            onClick={() => enter(DEMO_ACCOUNTS[demo.role], DEMO_PASSWORD)}
          >
            {demo.label}
          </Button>
        ))}
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        ¿No tienes cuenta?{" "}
        <Link
          href="/register"
          className="text-primary underline-offset-4 hover:underline"
        >
          Crea una aquí
        </Link>
        .
      </p>
    </main>
  );
}
