export class ApiError extends Error {
  readonly status: number;
  readonly messages: string[];

  constructor(status: number, messages: string[]) {
    super(messages.join("; "));
    this.name = "ApiError";
    this.status = status;
    this.messages = messages;
  }
}

function baseUrl(): string {
  const publicUrl = process.env.NEXT_PUBLIC_API_URL;
  const url =
    typeof window === "undefined"
      ? (process.env.API_URL ?? publicUrl)
      : publicUrl;
  return url ?? "http://localhost:8080";
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl()}/api/v1${path}`, {
      method,
      credentials: "omit",
      headers:
        body === undefined
          ? undefined
          : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, ["Network error"]);
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const messages: string[] = Array.isArray(data?.errors)
      ? data.errors
      : [typeof data?.error === "string" ? data.error : response.statusText];
    throw new ApiError(response.status, messages);
  }

  const text = response.status === 204 ? "" : await response.text();
  return text ? JSON.parse(text) : (undefined as T);
}

export function apiGet<T>(path: string): Promise<T> {
  return request<T>("GET", path);
}

export function apiSend<T>(
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown
): Promise<T> {
  return request<T>(method, path, body);
}

export function fromApiEnum<T extends string>(value: string): T {
  return value.toLowerCase() as T;
}

export function toApiEnum(value: string): string {
  return value.toUpperCase();
}
