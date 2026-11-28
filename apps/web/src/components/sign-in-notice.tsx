import { LogIn } from "lucide-react";

import { ButtonLink } from "@/components/button-link";

export function SignInNotice({ action }: { action: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
      <LogIn className="size-6 text-muted-foreground" aria-hidden />
      <p className="text-muted-foreground">
        Inicia sesión como cliente para {action}.
      </p>
      <ButtonLink href="/login">Iniciar sesión</ButtonLink>
    </div>
  );
}
