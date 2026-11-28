import { suppliers as mockSuppliers } from "@/data/catalog";
import type { Supplier } from "@/data/types";

export function useAllSuppliers(): Supplier[] {
  return mockSuppliers;
}

export function isMockSupplier(id: string): boolean {
  return mockSuppliers.some((supplier) => supplier.id === id);
}
