import type { Order } from "@/data/types";
import { apiGet, apiSend, fromApiEnum, toApiEnum } from "@/lib/api";
import type { CartLine } from "@/lib/cart";

export type PaymentMethod = "transfer" | "cash" | "card";

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  transfer: "Transferencia bancaria",
  cash: "Pago contra entrega",
  card: "Tarjeta de crédito o débito",
};

export type ClientOrder = Order & { paymentMethod: PaymentMethod };

type ApiOrder = Order & { paymentMethod: string };

function ordersPath(clientId: string): string {
  return `/users/${encodeURIComponent(clientId)}/orders`;
}

function toClientOrder(order: ApiOrder): ClientOrder {
  return {
    ...order,
    paymentMethod: fromApiEnum<PaymentMethod>(order.paymentMethod),
  };
}

export async function placeOrder(
  clientId: string,
  paymentMethod: PaymentMethod,
  lines: CartLine[]
): Promise<ClientOrder> {
  return toClientOrder(
    await apiSend<ApiOrder>("POST", ordersPath(clientId), {
      paymentMethod: toApiEnum(paymentMethod),
      lines: lines.map(({ id, quantity }) => ({ itemId: id, quantity })),
    })
  );
}

export async function getClientOrders(clientId: string): Promise<ClientOrder[]> {
  const orders = await apiGet<ApiOrder[]>(ordersPath(clientId));
  return orders.map(toClientOrder);
}
