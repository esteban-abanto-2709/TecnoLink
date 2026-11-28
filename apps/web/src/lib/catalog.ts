import type { CatalogQuery } from "@/data/catalog";
import type {
  CatalogItem,
  Category,
  Product,
  Service,
  Supplier,
} from "@/data/types";
import { ApiError, apiGet, fromApiEnum, toApiEnum } from "@/lib/api";

type ApiCategory = Omit<Category, "kind"> & { kind: string };

type ApiCatalogItem = Omit<CatalogItem, "kind" | "pricing"> & {
  kind: string;
  pricing: string | null;
};

type ApiProduct = Product & { status: string };

type ApiService = Omit<Service, "pricing"> & {
  pricing: string;
  status: string;
};

export async function getCategories(): Promise<Category[]> {
  const categories = await apiGet<ApiCategory[]>("/categories");
  return categories.map((category) => ({
    ...category,
    kind: fromApiEnum(category.kind),
  }));
}

export async function searchCatalog({
  query,
  categoryId,
  kind,
  minPrice,
  maxPrice,
}: CatalogQuery): Promise<CatalogItem[]> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({
    query,
    categoryId,
    kind: kind && toApiEnum(kind),
    minPrice,
    maxPrice,
  })) {
    if (value !== undefined) params.set(key, String(value));
  }
  const items = await apiGet<ApiCatalogItem[]>(`/catalog?${params}`);
  return items.map((item) => ({
    ...item,
    kind: fromApiEnum(item.kind),
    pricing: item.pricing
      ? fromApiEnum<Service["pricing"]>(item.pricing)
      : undefined,
  }));
}

export function getSuppliers(): Promise<Supplier[]> {
  return apiGet<Supplier[]>("/suppliers");
}

export async function getSupplier(id: string): Promise<Supplier | null> {
  try {
    return await apiGet<Supplier>(`/suppliers/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getSupplierItems(id: string): Promise<CatalogItem[]> {
  const path = `/suppliers/${encodeURIComponent(id)}`;
  const [products, services] = await Promise.all([
    apiGet<ApiProduct[]>(`${path}/products`),
    apiGet<ApiService[]>(`${path}/services`),
  ]);
  const active = (item: { status: string }) => item.status === "ACTIVE";

  return [
    ...products.filter(active).map((product) => ({
      id: product.id,
      kind: "product" as const,
      name: product.name,
      categoryId: product.categoryId,
      supplierId: product.supplierId,
      price: product.price,
      description: product.description,
    })),
    ...services.filter(active).map((service) => ({
      id: service.id,
      kind: "service" as const,
      name: service.name,
      categoryId: service.categoryId,
      supplierId: service.supplierId,
      price: service.price,
      pricing: fromApiEnum<Service["pricing"]>(service.pricing),
      description: service.description,
    })),
  ];
}
