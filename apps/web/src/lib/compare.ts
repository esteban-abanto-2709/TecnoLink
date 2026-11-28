"use client";

import { useSyncExternalStore } from "react";

import { ApiError, apiGet, apiSend } from "@/lib/api";

export const MAX_COMPARE = 4;

type Comparison = {
  clientId: string;
  comparisonId: number;
  ids: string[];
};

type ApiComparison = {
  id: number;
  clientId: string;
  createdOn: string;
  productIds: string[];
};

export type ComparisonTable = {
  productIds: string[];
  rows: { specification: string; values: string[] }[];
};

const STORAGE_KEY = "tecnolink-compare";
const EMPTY: string[] = [];

let comparison: Comparison | null = null;
const listeners = new Set<() => void>();

function isComparison(value: unknown): value is Comparison {
  if (!value || typeof value !== "object") return false;
  const { clientId, comparisonId, ids } = value as Partial<Comparison>;
  return (
    typeof clientId === "string" &&
    typeof comparisonId === "number" &&
    Array.isArray(ids) &&
    ids.every((id) => typeof id === "string")
  );
}

if (typeof window !== "undefined") {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed: unknown = JSON.parse(stored);
      if (isComparison(parsed)) comparison = parsed;
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }
}

function update(next: Comparison | null) {
  comparison = next;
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

function getSnapshot(): Comparison | null {
  return comparison;
}

function getServerSnapshot(): Comparison | null {
  return null;
}

export function useCompare(clientId: string | null) {
  const stored = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const own = stored && stored.clientId === clientId ? stored : null;
  const ids = own?.ids ?? EMPTY;
  return {
    ids,
    count: ids.length,
    isFull: ids.length >= MAX_COMPARE,
    comparisonId: own?.comparisonId ?? null,
  };
}

function save(clientId: string, { id, productIds }: ApiComparison) {
  update({ clientId, comparisonId: id, ids: productIds });
}

async function createComparison(clientId: string, productId: string) {
  save(
    clientId,
    await apiSend<ApiComparison>("POST", "/comparisons", {
      clientId,
      productIds: [productId],
    })
  );
}

function isNotFound(error: unknown) {
  return error instanceof ApiError && error.status === 404;
}

export async function toggleCompare(
  clientId: string,
  productId: string
): Promise<void> {
  const own = comparison?.clientId === clientId ? comparison : null;
  if (!own) return createComparison(clientId, productId);

  const path = `/comparisons/${own.comparisonId}/products`;

  if (own.ids.includes(productId)) {
    try {
      save(
        clientId,
        await apiSend<ApiComparison>(
          "DELETE",
          `${path}/${encodeURIComponent(productId)}`
        )
      );
    } catch (error) {
      if (!isNotFound(error)) throw error;
      update(null);
    }
    return;
  }

  try {
    save(clientId, await apiSend<ApiComparison>("POST", path, { productId }));
  } catch (error) {
    if (!isNotFound(error)) throw error;
    await createComparison(clientId, productId);
  }
}

export function clearCompare() {
  update(null);
}

export function getComparisonTable(
  comparisonId: number
): Promise<ComparisonTable> {
  return apiGet<ComparisonTable>(`/comparisons/${comparisonId}/table`);
}
