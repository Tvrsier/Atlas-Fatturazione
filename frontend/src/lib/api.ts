// Central API helpers and endpoint definitions
// Purpose: build URLs from env, expose ENDPOINTS names and provide apiGet/apiPost helpers

// replaced external `qs` dependency with an internal serializer using URLSearchParams

export { APP_ENV, API_HOST, API_PORT, API_PROTOCOL, getApiBaseUrl } from "@/lib/env";
import { APP_ENV, getApiBaseUrl } from "@/lib/env";
import { clearAuthSession } from "@/lib/auth-session";

export type EnvType = "local-mocked" | "local" | "local-ngrok" | "test" | "prod";
export const ENV: EnvType = (APP_ENV as EnvType) || "local-mocked";

// Base URL builder
function baseUrl(pathname = "") {
  return getApiBaseUrl(pathname);
}

// Helper to serialize query objects without external deps
function serializeQuery(query: Record<string, unknown>): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) {
      value.forEach((v) => params.append(key, String(v)));
    } else if (typeof value === "object") {
      // For nested objects, JSON-stringify them
      params.append(key, JSON.stringify(value));
    } else {
      params.append(key, String(value));
    }
  });
  return params.toString();
}

function isBodyInit(value: unknown): value is BodyInit {
  return (
    value instanceof FormData ||
    value instanceof Blob ||
    value instanceof URLSearchParams ||
    value instanceof ArrayBuffer ||
    ArrayBuffer.isView(value)
  );
}

function prepareRequestBody(body: unknown): { body?: BodyInit; isJson: boolean } {
  if (body === undefined) return { body: undefined, isJson: false };
  if (body === null) return { body: "null", isJson: true };
  if (typeof body === "string") return { body, isJson: true };
  if (isBodyInit(body)) return { body, isJson: false };

  return { body: JSON.stringify(body), isJson: true };
}

// Define endpoints here with friendly names. Comment each.
export const ENDPOINTS = {
  // Auth: login (expects { email, password }) -> returns token and optional user
  authLogin: "/auth/login",
  // Auth: register new user (expects registration payload) -> returns token and optional user
  authRegister: "/auth/register",
  // Auth: get current user profile (expects Authorization header: Bearer <token>)
  authMe: "/auth/me",
  // Invoices: list invoices (GET), create invoice (POST)
  invoices: "/invoices",
  // Documents upload endpoint
  documentsUpload: "/documents/upload",
  // Delegations: list/create
  delegations: "/delegations",
  // Clients: list clients for autocomplete
  clients: "/invoices/clients",
  // Example: send invoice by email
  invoicesSend: "/invoices/send",
  // Other endpoints can be added here as needed
} as const;

export type InvoiceDocumentType = "pdf" | "xml";

export const IS_MOCK = ENV === "local-mocked";

// Helper to build full URL from endpoint key or path
export function buildUrl(endpointPath: string, query?: Record<string, unknown>) {
  const url = baseUrl(endpointPath);
  if (query && Object.keys(query).length) {
    return `${url}?${serializeQuery(query)}`;
  }
  return url;
}

// Generic fetch wrapper
interface ErrorBody {
  message?: string;
  [key: string]: unknown;
}

interface HttpError extends Error {
  status?: number;
  body?: ErrorBody | string | null;
}

async function fetchJson<T = unknown>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);

  const text = await res.text();
  if (!res.ok) {
    // Try to parse error body
    let parsed: ErrorBody | string | null;
    try {
      parsed = text ? (JSON.parse(text) as ErrorBody) : { message: res.statusText };
    } catch (e) {
      parsed = text || null;
    }

    const message = typeof parsed === "object" && parsed !== null && "message" in parsed ? parsed.message : res.statusText;
    const err = new Error(message) as HttpError;
    err.status = res.status;
    err.body = parsed;

    // Intercept 401/403 globally: clear session and redirect to landing
    if (res.status === 401 || res.status === 403) {
      try {
        clearAuthSession();
      } catch {
        // ignore storage errors
      }
      window.location.replace("/");
    }

    throw err;
  }

  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch (e) {
    // Return raw text if not JSON
    return text as unknown as T;
  }
}

// Convenience methods
export async function apiGet<T = unknown>(endpointPath: string, query?: Record<string, unknown>, token?: string): Promise<T> {
  // Mock: return local mock if available
  if (IS_MOCK) {
    // Try to import mocks dynamically from /src/mocks (not implemented here)
    // For now return empty structures for common endpoints
    if (endpointPath === ENDPOINTS.authMe) return ({ name: "Mock User", email: "mock@example.com" } as unknown) as T;
    if (endpointPath === ENDPOINTS.invoices) {
      return ({
        data: [{ id: "MOCK-1", client: "Demo", date: "2025-01-01", amount: 100, status: "draft" }],
        last_invoice_number: "MOCK-0001",
      } as unknown) as T;
    }
    return ({} as unknown) as T;
  }

  const url = buildUrl(endpointPath, query);
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return fetchJson<T>(url, { method: "GET", headers });
}

export async function apiPost<T = unknown>(endpointPath: string, body?: unknown, token?: string): Promise<T> {
    if (IS_MOCK) {
    // Provide fake responses for login
    if (endpointPath === ENDPOINTS.authLogin) {
      // Safely extract email from body without using `any` to satisfy ESLint
      const bodyObj = body as Record<string, unknown> | undefined;
      const email = bodyObj && typeof bodyObj["email"] === "string" ? (bodyObj["email"] as string) : undefined;
      return ({ access_token: "mock-token", user: { name: "Mock User", email } } as unknown) as T;
    }
    // Mock register: restituisce lo stesso formato del login
    if (endpointPath === ENDPOINTS.authRegister) {
      const bodyObj = body as Record<string, unknown> | undefined;
      const email = bodyObj && typeof bodyObj["email"] === "string" ? (bodyObj["email"] as string) : undefined;
      return ({ access_token: "mock-token", user: { name: "Mock User", email } } as unknown) as T;
    }
    return ({} as unknown) as T;
  }

  const url = buildUrl(endpointPath);
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const preparedBody = prepareRequestBody(body);
  if (preparedBody.isJson) headers["Content-Type"] = "application/json";

  return fetchJson<T>(url, {
    method: "POST",
    headers,
    body: preparedBody.body,
  });
}

export async function apiPostWithHeaders<T = unknown>(
  endpointPath: string,
  body?: unknown,
  token?: string,
  extraHeaders?: Record<string, string>
): Promise<T> {
  if (IS_MOCK) {
    return apiPost<T>(endpointPath, body, token);
  }

  const url = buildUrl(endpointPath);
  const headers: Record<string, string> = { ...(extraHeaders ?? {}) };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const preparedBody = prepareRequestBody(body);
  if (preparedBody.isJson) headers["Content-Type"] = "application/json";

  return fetchJson<T>(url, {
    method: "POST",
    headers,
    body: preparedBody.body,
  });
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface InvoiceDocumentTarget {
  /** Identificativo univoco della fattura: preferito, evita ambiguità fra anni e sezionali. */
  id?: string;
  /** Numero fattura: usato per il nome file e come fallback legacy se manca l'id. */
  number: string;
}

export function buildInvoiceDocumentPath(target: InvoiceDocumentTarget, documentType: InvoiceDocumentType): string {
  if (target.id && UUID_PATTERN.test(target.id)) {
    return `/api/v1/invoices/id/${target.id}/${documentType}`;
  }
  return `/api/v1/invoices/${encodeURIComponent(target.number)}/${documentType}`;
}

export async function downloadInvoiceDocument(
  target: InvoiceDocumentTarget,
  documentType: InvoiceDocumentType,
  token?: string
): Promise<Response> {
  const invoiceNumber = target.number;
  const endpointPath = buildInvoiceDocumentPath(target, documentType);

  if (IS_MOCK) {
    return new Response(new Blob([`Mock ${documentType.toUpperCase()} document`]), {
      status: 200,
      headers: {
        "Content-Type": documentType === "pdf" ? "application/pdf" : "application/xml",
        "Content-Disposition": `attachment; filename="${invoiceNumber}.${documentType}"`,
      },
    });
  }

  const url = baseUrl(endpointPath);
  const headers: Record<string, string> = {
    Accept: documentType === "pdf" ? "application/pdf" : "application/xml",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(url, {
    method: "GET",
    headers,
  });
}
