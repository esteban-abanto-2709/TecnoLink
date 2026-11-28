import type { Category, CategoryKind } from "@/data/types";
import { apiGet, apiSend, fromApiEnum, toApiEnum } from "@/lib/api";
import type { SupplierAccount, SupplierStatus } from "@/lib/catalog";

export const supplierStatusLabels: Record<SupplierStatus, string> = {
  verified: "Verificado",
  pending: "Por revisar",
  suspended: "Suspendido",
};

export type AdminCategory = Category & { active: boolean };

export type AdminSupplier = SupplierAccount & { reviewedOn: string };

type ApiAdminCategory = Omit<AdminCategory, "kind"> & { kind: string };

type ApiAdminSupplier = Omit<AdminSupplier, "status" | "reviewedOn"> & {
  status: string;
  reviewedOn: string | null;
};

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const categories = await apiGet<ApiAdminCategory[]>("/admin/categories");
  return categories.map((category) => ({
    ...category,
    kind: fromApiEnum(category.kind),
  }));
}

export async function createCategory(name: string, kind: CategoryKind) {
  await apiSend("POST", "/admin/categories", {
    name: name.trim(),
    kind: toApiEnum(kind),
  });
}

export async function renameCategory(id: string, name: string) {
  await apiSend("PATCH", `/admin/categories/${encodeURIComponent(id)}`, {
    name: name.trim(),
  });
}

export async function setCategoryActive(id: string, active: boolean) {
  await apiSend(
    "PATCH",
    `/admin/categories/${encodeURIComponent(id)}/status`,
    { active }
  );
}

export async function getAdminSuppliers(): Promise<AdminSupplier[]> {
  const suppliers = await apiGet<ApiAdminSupplier[]>("/admin/suppliers");
  return suppliers.map((supplier) => ({
    ...supplier,
    status: fromApiEnum<SupplierStatus>(supplier.status),
    reviewedOn: supplier.reviewedOn ?? "",
  }));
}

export async function reviewSupplier(
  id: string,
  status: SupplierStatus,
  note: string
) {
  await apiSend(
    "PATCH",
    `/admin/suppliers/${encodeURIComponent(id)}/review`,
    { status: toApiEnum(status), note: note.trim() }
  );
}
