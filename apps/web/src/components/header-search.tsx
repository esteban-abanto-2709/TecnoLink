"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HeaderSearchForm({ query }: { query?: string }) {
  return (
    <form action="/search" className="order-3 w-full sm:order-none sm:flex-1">
      <div className="flex gap-2">
        <Input
          key={query ?? ""}
          type="search"
          name="q"
          defaultValue={query}
          aria-label="Buscar equipos y servicios"
          placeholder="Laptop, impresora, soporte técnico…"
        />
        <Button type="submit" size="icon" aria-label="Buscar">
          <Search />
        </Button>
      </div>
    </form>
  );
}

export function HeaderSearch() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query =
    pathname === "/search" ? (searchParams.get("q") ?? undefined) : undefined;

  return <HeaderSearchForm query={query} />;
}
