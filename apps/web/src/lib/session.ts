"use client";

import { useSyncExternalStore } from "react";

import { apiSend, fromApiEnum, toApiEnum } from "@/lib/api";

export type Role = "client" | "supplier" | "admin";

export type Session = {
  userId: string;
  name: string;
  email: string;
  role: Role;
  supplierId?: string;
};

export type RegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: Role;
  phone?: string;
  businessName?: string;
  ruc?: string;
  district?: string;
  description?: string;
};

type ApiSession = {
  userId: string;
  name: string;
  email: string;
  role: string;
  supplierId: string | null;
};

export const roleLabels: Record<Role, string> = {
  client: "Cliente",
  supplier: "Proveedor",
  admin: "Administrador",
};

export const roleHome: Record<Role, string> = {
  client: "/",
  supplier: "/supplier",
  admin: "/admin",
};

export const DEMO_SUPPLIER_ID = "techperu";

export const DEMO_PASSWORD = "demo1234";

export const DEMO_ACCOUNTS: Record<Role, string> = {
  client: "cliente@tecnolink.pe",
  supplier: "ventas@techperu.pe",
  admin: "admin@tecnolink.pe",
};

const STORAGE_KEY = "tecnolink-session";

let session: Session | null = null;
const listeners = new Set<() => void>();

if (typeof window !== "undefined") {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed: unknown = JSON.parse(stored);
      if (
        parsed &&
        typeof parsed === "object" &&
        "userId" in parsed &&
        typeof parsed.userId === "string"
      ) {
        session = parsed as Session;
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }
}

function update(next: Session | null) {
  session = next;
  if (next) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } else {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Session | null {
  return session;
}

function getServerSnapshot(): Session | null {
  return null;
}

export function useSession(): Session | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useClientId(): string | null {
  const session = useSession();
  return session?.role === "client" ? session.userId : null;
}

export function useActiveSupplierId(): string {
  return useSession()?.supplierId ?? DEMO_SUPPLIER_ID;
}

export function useSupplierId(): string | null {
  const session = useSession();
  return session?.role === "supplier" ? (session.supplierId ?? null) : null;
}

export function signIn(next: Session) {
  update(next);
}

export function signOut() {
  update(null);
}

function signInFromApi(data: ApiSession): Session {
  const next: Session = {
    ...data,
    role: fromApiEnum<Role>(data.role),
    supplierId: data.supplierId ?? undefined,
  };
  signIn(next);
  return next;
}

export async function signInWithPassword(
  email: string,
  password: string
): Promise<Session> {
  return signInFromApi(
    await apiSend<ApiSession>("POST", "/auth/login", { email, password })
  );
}

export async function registerAccount(input: RegisterInput): Promise<Session> {
  return signInFromApi(
    await apiSend<ApiSession>("POST", "/auth/register", {
      ...input,
      role: toApiEnum(input.role),
    })
  );
}

export async function switchRole(role: Role): Promise<Session> {
  return signInWithPassword(DEMO_ACCOUNTS[role], DEMO_PASSWORD);
}
