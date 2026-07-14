import type { ClientTypeValue } from "@/lib/invoice";

export interface StoredClientSuggestion {
  id: string;
  label: string;
  clientType: ClientTypeValue;
  firstName: string;
  lastName: string;
  companyName: string;
  vatNumber: string;
  taxCode: string;
  address: string;
  city: string;
  postalCode: string;
  province: string;
  country: string;
  pec: string;
  recipientCode: string;
}

export interface ApiClientRecord {
  id?: unknown;
  clientType?: unknown;
  firstName?: unknown;
  lastName?: unknown;
  companyName?: unknown;
  vatNumber?: unknown;
  taxCode?: unknown;
  address?: unknown;
  city?: unknown;
  postalCode?: unknown;
  province?: unknown;
  country?: unknown;
  pec?: unknown;
  recipientCode?: unknown;
  name?: unknown;
  surname?: unknown;
  clientName?: unknown;
  businessName?: unknown;
  customer?: unknown;
  recipient?: unknown;
  partitaIva?: unknown;
  codiceFiscale?: unknown;
}

const toTrimmedString = (value: unknown): string => {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value).trim();
  return "";
};

const pickString = (...values: unknown[]): string => values.map(toTrimmedString).find(Boolean) ?? "";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

export const normalizeClientType = (value: unknown): ClientTypeValue | null => {
  if (value === "private" || value === "company" || value === "public_administration") return value;
  return null;
};

export const clientDisplayLabel = (
  client: Pick<StoredClientSuggestion, "clientType" | "firstName" | "lastName" | "companyName" | "vatNumber" | "taxCode">
) => {
  const person = [client.firstName, client.lastName].filter(Boolean).join(" ").trim();
  const business = client.companyName.trim();
  const base = client.clientType === "private" ? person : business || person;
  const code = client.vatNumber.trim() || client.taxCode.trim();
  return [base, code ? `• ${code}` : ""].join(" ").trim();
};

const inferClientType = (record: ApiClientRecord): ClientTypeValue | null => {
  const explicit = normalizeClientType(record.clientType);
  if (explicit) return explicit;

  const companyName = pickString(record.companyName, record.businessName, record.clientName);
  const vatNumber = pickString(record.vatNumber, record.partitaIva);
  const taxCode = pickString(record.taxCode, record.codiceFiscale);
  const personalName = pickString(record.firstName, record.lastName, record.name, record.surname);

  if (companyName || vatNumber || taxCode) return "company";
  if (personalName) return "private";
  return null;
};

const buildSuggestionId = (record: ApiClientRecord, fallbackIndex: number) => {
  const id = pickString(record.id);
  if (id) return id;

  const fields = [
    record.clientType,
    record.firstName,
    record.lastName,
    record.companyName,
    record.vatNumber,
    record.taxCode,
    record.address,
    record.city,
    record.postalCode,
    record.province,
  ]
    .map(toTrimmedString)
    .filter(Boolean)
    .join("-");

  return fields || `client-${fallbackIndex}`;
};

export const normalizeClientSuggestion = (record: ApiClientRecord, fallbackIndex = 0): StoredClientSuggestion | null => {
  const clientType = inferClientType(record);
  if (!clientType) return null;

  const firstName = pickString(record.firstName, record.name);
  const lastName = pickString(record.lastName, record.surname);
  const companyName = pickString(record.companyName, record.businessName, record.clientName);
  const vatNumber = pickString(record.vatNumber, record.partitaIva);
  const taxCode = pickString(record.taxCode, record.codiceFiscale);
  const address = pickString(record.address, (isRecord(record.customer) ? record.customer.address : undefined));
  const city = pickString(record.city, (isRecord(record.customer) ? record.customer.city : undefined));
  const postalCode = pickString(record.postalCode, (isRecord(record.customer) ? record.customer.postalCode : undefined));
  const province = pickString(record.province, (isRecord(record.customer) ? record.customer.province : undefined));
  const country = pickString(record.country, (isRecord(record.customer) ? record.customer.country : undefined)) || "IT";
  const pec = pickString(record.pec, (isRecord(record.recipient) ? record.recipient.pec : undefined));
  const recipientCode = pickString(record.recipientCode, (isRecord(record.recipient) ? record.recipient.code : undefined));

  const label = clientDisplayLabel({
    clientType,
    firstName,
    lastName,
    companyName,
    vatNumber,
    taxCode,
  });

  return {
    id: buildSuggestionId(record, fallbackIndex),
    label,
    clientType,
    firstName,
    lastName,
    companyName,
    vatNumber,
    taxCode,
    address,
    city,
    postalCode,
    province,
    country,
    pec,
    recipientCode,
  };
};

const extractArray = (value: unknown): unknown[] | null => (Array.isArray(value) ? value : null);

const extractCandidates = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) return payload;
  if (!isRecord(payload)) return [];

  for (const key of ["data", "items", "clients", "results"] as const) {
    const nested = extractArray(payload[key]);
    if (nested) return nested;
  }

  const looksLikeClient = [
    "clientType",
    "firstName",
    "lastName",
    "companyName",
    "vatNumber",
    "taxCode",
    "name",
    "surname",
    "clientName",
    "businessName",
    "partitaIva",
    "codiceFiscale",
  ].some((key) => key in payload);

  return looksLikeClient ? [payload] : [];
};

export const normalizeClientSuggestions = (payload: unknown): StoredClientSuggestion[] => {
  return extractCandidates(payload)
    .map((record, index) => (isRecord(record) ? normalizeClientSuggestion(record as ApiClientRecord, index) : null))
    .filter((item): item is StoredClientSuggestion => Boolean(item));
};

export function filterClientSuggestions(clients: StoredClientSuggestion[], query: string, limit = 8) {
  const term = query.trim().toLowerCase();
  const pool = [...clients];

  if (!term) return pool.slice(0, limit);

  return pool.filter((client) => {
    const haystack = [
      client.label,
      client.firstName,
      client.lastName,
      client.companyName,
      client.vatNumber,
      client.taxCode,
      client.pec,
      client.recipientCode,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(term);
  }).slice(0, limit);
}

export const buildClientSearchQuery = (clientType: ClientTypeValue, query: string) => {
  const trimmed = query.trim();
  return trimmed ? { q: trimmed, clientType } : { clientType };
};

