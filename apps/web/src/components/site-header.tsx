import { Suspense } from "react";
import Link from "next/link";
import { Link2, Scale, ShoppingCart } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { CartCount } from "@/components/cart-count";
import { CompareCount } from "@/components/compare-count";
import { HeaderSearch, HeaderSearchForm } from "@/components/header-search";
import { UserMenu } from "@/components/user-menu";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:gap-x-6 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-primary transition-colors hover:text-foreground"
        >
          <Link2 className="size-5" />
          <span className="font-heading text-lg font-semibold">TecnoLink</span>
        </Link>

        <Suspense fallback={<HeaderSearchForm />}>
          <HeaderSearch />
        </Suspense>

        <nav className="ml-auto flex items-center gap-1">
          <ButtonLink
            href="/compare"
            variant="ghost"
            size="sm"
            aria-label="Comparador"
          >
            <Scale className="sm:hidden" />
            <span className="hidden sm:inline">Comparar</span>
            <CompareCount />
          </ButtonLink>
          <ButtonLink
            href="/cart"
            variant="ghost"
            size="icon-sm"
            aria-label="Carrito"
            className="relative"
          >
            <ShoppingCart />
            <CartCount />
          </ButtonLink>
          <UserMenu />
        </nav>
      </div>
    </header>
  );
}
