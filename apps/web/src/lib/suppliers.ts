"use client";

import { useSyncExternalStore } from "react";

import { suppliers as mockSuppliers } from "@/data/catalog";
import type { Supplier } from "@/data/types";

const STORAGE_KEY = "tecnolink-suppliers";
const EMPTY: Supplier[] = [];

let registered: Supplier[] = EMPTY;
const listeners = new Set<() => void>();

if (typeof window !== "undefined") {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed)) registered = parsed as Supplier[];
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }
}

function update(next: Supplier[]) {
  registered = next;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Supplier[] {
  return registered;
}

function getServerSnapshot(): Supplier[] {
  return EMPTY;
}

export function registerSupplier(input: {
  id: string;
  name: string;
  ruc: string;
  phone: string;
  district: string;
  description: string;
}): Supplier {
  const supplier: Supplier = {
    ...input,
    since: new Date().getFullYear(),
    verified: false,
  };

  update([supplier, ...registered]);
  return supplier;
}

export function useRegisteredSuppliers(): Supplier[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useAllSuppliers(): Supplier[] {
  return [...useRegisteredSuppliers(), ...mockSuppliers];
}

export function useSupplierById(id: string): Supplier | undefined {
  return useAllSuppliers().find((supplier) => supplier.id === id);
}

export function isMockSupplier(id: string): boolean {
  return mockSuppliers.some((supplier) => supplier.id === id);
}
