"use client";

import { useSyncExternalStore } from "react";

import { quotes as mockQuotes } from "@/data/catalog";
import type { Quote, QuoteStatus } from "@/data/types";
import { apiGet, apiSend, fromApiEnum } from "@/lib/api";

export type QuoteAnswer = NonNullable<Quote["answer"]>;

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

type QuoteState = {
  own: Quote[];
  answers: Record<string, QuoteAnswer>;
};

const STORAGE_KEY = "tecnolink-quotes";
const EMPTY: QuoteState = { own: [], answers: {} };

let state: QuoteState = EMPTY;
const listeners = new Set<() => void>();

if (typeof window !== "undefined") {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed: unknown = JSON.parse(stored);
      if (parsed && typeof parsed === "object" && "own" in parsed) {
        state = parsed as QuoteState;
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }
}

function update(next: QuoteState) {
  state = next;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): QuoteState {
  return state;
}

function getServerSnapshot(): QuoteState {
  return EMPTY;
}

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

export function answerQuote(id: string, answer: QuoteAnswer) {
  update({ ...state, answers: { ...state.answers, [id]: answer } });
}

function applyAnswers(quotes: Quote[], answers: QuoteState["answers"]): Quote[] {
  return quotes.map((quote) => {
    const answer = answers[quote.id];
    if (!answer) return quote;
    return { ...quote, status: "answered" as const, answer };
  });
}

export function useQuotes(): Quote[] {
  const current = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  return applyAnswers([...current.own, ...mockQuotes], current.answers);
}
