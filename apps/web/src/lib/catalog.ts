import type {
  CatalogItem,
  Category,
  CategoryKind,
  Product,
  Review,
  Service,
  Supplier,
} from "@/data/types";
import { ApiError, apiGet, fromApiEnum, toApiEnum } from "@/lib/api";

type CatalogQuery = {
  query?: string;
  categoryId?: string;
  kind?: CategoryKind;
  minPrice?: number;
  maxPrice?: number;
};

type ApiCategory = Omit<Category, "kind"> & { kind: string };

type ApiCatalogItem = Omit<CatalogItem, "kind" | "pricing"> & {
  kind: string;
  pricing: string | null;
};

type ApiProduct = Omit<Product, "specs"> & {
  specs: { name: string; value: string; unit: string | null }[];
  status: string;
};

type ApiService = Omit<Service, "pricing"> & {
  pricing: string;
  status: string;
};

type ApiReview = Omit<Review, "id" | "comment"> & {
  id: number;
  comment: string | null;
};

export type ReviewSummary = { reviews: Review[]; average: number | null };

export type SupplierStatus = "verified" | "pending" | "suspended";

export type SupplierAccount = Supplier & {
  status: SupplierStatus;
  reviewNote: string;
};

type ApiSupplierAccount = Supplier & {
  status: string;
  reviewNote: string | null;
};

async function getOrNull<T>(path: string): Promise<T | null> {
  try {
    return await apiGet<T>(path);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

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

export function getSupplier(id: string): Promise<Supplier | null> {
  return getOrNull<Supplier>(`/suppliers/${encodeURIComponent(id)}`);
}

export async function getSupplierAccount(
  id: string
): Promise<SupplierAccount | null> {
  const supplier = await getOrNull<ApiSupplierAccount>(
    `/suppliers/${encodeURIComponent(id)}`
  );
  return (
    supplier && {
      ...supplier,
      status: fromApiEnum<SupplierStatus>(supplier.status),
      reviewNote: supplier.reviewNote ?? "",
    }
  );
}

export async function getProduct(id: string): Promise<Product | null> {
  const product = await getOrNull<ApiProduct>(
    `/products/${encodeURIComponent(id)}`
  );
  if (product?.status !== "ACTIVE") return null;
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    categoryId: product.categoryId,
    supplierId: product.supplierId,
    price: product.price,
    stock: product.stock,
    description: product.description,
    specs: Object.fromEntries(
      product.specs.map(({ name, value, unit }) => [
        name,
        unit ? `${value} ${unit}` : value,
      ])
    ),
  };
}

export async function getService(id: string): Promise<Service | null> {
  const service = await getOrNull<ApiService>(
    `/services/${encodeURIComponent(id)}`
  );
  if (service?.status !== "ACTIVE") return null;
  return {
    id: service.id,
    name: service.name,
    categoryId: service.categoryId,
    supplierId: service.supplierId,
    price: service.price,
    pricing: fromApiEnum(service.pricing),
    description: service.description,
    coverage: service.coverage,
  };
}

export async function getReviews(targetId: string): Promise<ReviewSummary> {
  const { reviews, average } = await apiGet<{
    reviews: ApiReview[];
    average: number | null;
  }>(`/reviews?targetId=${encodeURIComponent(targetId)}`);
  return {
    average,
    reviews: reviews.map((review) => ({
      ...review,
      id: String(review.id),
      comment: review.comment ?? "",
    })),
  };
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
