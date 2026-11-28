import type { Product, Service, ServicePricing } from "@/data/types";
import { apiGet, apiSend, fromApiEnum, toApiEnum } from "@/lib/api";

export type ListingSpec = { name: string; value: string; unit: string };

export type SupplierProduct = Omit<Product, "specs"> & {
  specs: ListingSpec[];
};

type Status = { status: string };

type ApiProduct = Omit<Product, "specs"> &
  Status & {
    specs: { name: string; value: string; unit: string | null }[];
  };

type ApiService = Omit<Service, "pricing"> & Status & { pricing: string };

type ProductInput = {
  name: string;
  brand: string;
  price: number;
  stock: number;
  description: string;
  specs: ListingSpec[];
};

type ServiceInput = {
  name: string;
  price: number;
  pricing: ServicePricing;
  description: string;
  coverage: string;
};

function listingsPath(supplierId: string, kind: "products" | "services") {
  return `/suppliers/${encodeURIComponent(supplierId)}/${kind}`;
}

function productBody<T extends ProductInput>(input: T) {
  return {
    ...input,
    specs: input.specs.map(({ name, value, unit }) => ({
      name: name.trim(),
      value: value.trim(),
      unit: unit.trim() || null,
    })),
  };
}

function serviceBody<T extends ServiceInput>(input: T) {
  return { ...input, pricing: toApiEnum(input.pricing) };
}

export async function getSupplierListings(
  supplierId: string
): Promise<{
  products: (SupplierProduct & Status)[];
  services: (Service & Status)[];
}> {
  const [products, services] = await Promise.all([
    apiGet<ApiProduct[]>(listingsPath(supplierId, "products")),
    apiGet<ApiService[]>(listingsPath(supplierId, "services")),
  ]);

  return {
    products: products.map((product) => ({
      id: product.id,
      name: product.name,
      brand: product.brand,
      categoryId: product.categoryId,
      supplierId: product.supplierId,
      price: product.price,
      stock: product.stock,
      description: product.description,
      status: product.status,
      specs: product.specs.map(({ name, value, unit }) => ({
        name,
        value,
        unit: unit ?? "",
      })),
    })),
    services: services.map((service) => ({
      id: service.id,
      name: service.name,
      categoryId: service.categoryId,
      supplierId: service.supplierId,
      price: service.price,
      pricing: fromApiEnum<ServicePricing>(service.pricing),
      description: service.description,
      coverage: service.coverage,
      status: service.status,
    })),
  };
}

export async function getSupplierListing(supplierId: string, id: string) {
  const { products, services } = await getSupplierListings(supplierId);
  const product = products.find((item) => item.id === id);
  if (product) return { kind: "product" as const, product };

  const service = services.find((item) => item.id === id);
  if (service) return { kind: "service" as const, service };

  return null;
}

export function publishProduct(
  supplierId: string,
  input: ProductInput & { categoryId: string }
): Promise<{ id: string }> {
  return apiSend(
    "POST",
    listingsPath(supplierId, "products"),
    productBody(input)
  );
}

export function publishService(
  supplierId: string,
  input: ServiceInput & { categoryId: string }
): Promise<{ id: string }> {
  return apiSend(
    "POST",
    listingsPath(supplierId, "services"),
    serviceBody(input)
  );
}

export function editProduct(
  supplierId: string,
  id: string,
  input: ProductInput
): Promise<{ id: string }> {
  return apiSend(
    "PUT",
    `${listingsPath(supplierId, "products")}/${encodeURIComponent(id)}`,
    productBody(input)
  );
}

export function editService(
  supplierId: string,
  id: string,
  input: ServiceInput
): Promise<{ id: string }> {
  return apiSend(
    "PUT",
    `${listingsPath(supplierId, "services")}/${encodeURIComponent(id)}`,
    serviceBody(input)
  );
}
