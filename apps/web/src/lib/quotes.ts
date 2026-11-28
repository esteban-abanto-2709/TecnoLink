import type { QuoteStatus } from "@/data/types";
import { apiGet, apiSend, fromApiEnum } from "@/lib/api";

export type QuoteRequest = {
  id: number;
  listingId: string;
  requestedOn: string;
  quantity: number;
  requirement: string;
  status: QuoteStatus;
  quote: {
    validUntil: string;
    subtotal: number;
    igv: number;
    total: number;
    conditions: string;
    notes: string;
  } | null;
};

type ApiQuoteRequest = Omit<QuoteRequest, "status" | "quote"> & {
  status: string;
  quote:
    | (Omit<NonNullable<QuoteRequest["quote"]>, "notes"> & {
        notes: string | null;
      })
    | null;
};

export const quoteStatusLabels: Record<QuoteStatus, string> = {
  sent: "Enviada",
  answered: "Respondida",
  expired: "Vencida",
};

function toQuoteRequest({
  status,
  quote,
  ...request
}: ApiQuoteRequest): QuoteRequest {
  return {
    ...request,
    status: fromApiEnum<QuoteStatus>(status),
    quote: quote && { ...quote, notes: quote.notes ?? "" },
  };
}

export async function requestQuote(input: {
  clientId: string;
  listingId: string;
  quantity: number;
  requirement: string;
}): Promise<QuoteRequest> {
  return toQuoteRequest(
    await apiSend<ApiQuoteRequest>("POST", "/quote-requests", input)
  );
}

export async function getClientQuotes(
  clientId: string
): Promise<QuoteRequest[]> {
  const requests = await apiGet<ApiQuoteRequest[]>(
    `/quote-requests?clientId=${encodeURIComponent(clientId)}`
  );
  return requests.map(toQuoteRequest);
}

export async function getSupplierQuotes(
  supplierId: string
): Promise<QuoteRequest[]> {
  const requests = await apiGet<ApiQuoteRequest[]>(
    `/quote-requests?supplierId=${encodeURIComponent(supplierId)}`
  );
  return requests.map(toQuoteRequest);
}

export async function answerQuote(
  id: number,
  input: {
    validityDays: number;
    subtotal: number;
    conditions: string;
    notes: string;
  }
): Promise<QuoteRequest> {
  return toQuoteRequest(
    await apiSend<ApiQuoteRequest>("POST", `/quote-requests/${id}/answer`, {
      ...input,
      notes: input.notes || null,
    })
  );
}
