import { LogIn } from "lucide-react";

import { ButtonLink } from "@/components/button-link";

type SignInNoticeProps = {
  action: string;
  as?: "cliente" | "proveedor" | "administrador";
};

export function SignInNotice({ action, as = "cliente" }: SignInNoticeProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
      <LogIn className="size-6 text-muted-foreground" aria-hidden />
      <p className="text-muted-foreground">
        Inicia sesión como {as} para {action}.
      </p>
      <ButtonLink href="/login">Iniciar sesión</ButtonLink>
    </div>
  );
}
