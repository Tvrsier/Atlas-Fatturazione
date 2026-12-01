import { apiGet, ENDPOINTS } from "@/lib/api";

export const TIPO_DOCUMENTO_VALUES = [
  "TD01",
  "TD02",
  "TD03",
  "TD04",
  "TD05",
  "TD06",
  "TD07",
  "TD08",
  "TD09",
  "TD16",
  "TD17",
  "TD18",
  "TD19",
  "TD20",
  "TD21",
  "TD22",
  "TD23",
  "TD24",
  "TD25",
  "TD26",
  "TD27",
  "TD28",
] as const;

export type TipoDocumentoValue = (typeof TIPO_DOCUMENTO_VALUES)[number];

export const NATURA_VALUES = [
  "N1",
  "N2.1",
  "N2.2",
  "N3.1",
  "N3.2",
  "N3.3",
  "N3.4",
  "N3.5",
  "N3.6",
  "N4",
  "N5",
  "N6.1",
  "N6.2",
  "N6.3",
  "N6.4",
  "N6.5",
  "N6.6",
  "N6.7",
  "N6.8",
  "N6.9",
  "N7",
] as const;

export type NaturaValue = (typeof NATURA_VALUES)[number];

export const PAYMENT_METHOD_VALUES = [
  "MP01",
  "MP02",
  "MP03",
  "MP04",
  "MP05",
  "MP06",
  "MP07",
  "MP08",
  "MP09",
  "MP10",
  "MP11",
  "MP12",
  "MP13",
  "MP14",
  "MP15",
  "MP16",
  "MP17",
  "MP18",
  "MP19",
  "MP20",
  "MP21",
  "MP22",
  "MP23",
] as const;

export type PaymentMethodValue = (typeof PAYMENT_METHOD_VALUES)[number];

export const PAYMENT_DETAILS_FIELDS = [
  "beneficiary",
  "financialInstitution",
  "iban",
  "abi",
  "cab",
  "bic",
  "paymentCode",
  "postalOfficeCode",
] as const;

export type PaymentDetailsField = (typeof PAYMENT_DETAILS_FIELDS)[number];

export interface PaymentDetails {
  beneficiary?: string | null;
  financialInstitution?: string | null;
  iban?: string | null;
  abi?: string | null;
  cab?: string | null;
  bic?: string | null;
  paymentCode?: string | null;
  postalOfficeCode?: string | null;
}

export interface UserPaymentProfile extends PaymentDetails {
  paymentMethod: PaymentMethodValue;
}

const PAYMENT_DETAILS_FIELDS_BY_METHOD: Partial<
  Record<PaymentMethodValue, readonly PaymentDetailsField[]>
> = {
  MP05: ["beneficiary", "financialInstitution", "iban", "abi", "cab", "bic", "paymentCode"],
  MP11: ["financialInstitution", "abi", "cab", "paymentCode"],
  MP12: ["financialInstitution", "paymentCode"],
  MP18: ["postalOfficeCode", "paymentCode"],
  MP19: ["beneficiary", "iban", "bic", "paymentCode"],
  MP20: ["beneficiary", "iban", "bic", "paymentCode"],
  MP23: ["paymentCode"],
};

const PAYMENT_DETAILS_REQUIRED_FIELDS_BY_METHOD: Partial<
  Record<PaymentMethodValue, readonly PaymentDetailsField[]>
> = {
  MP05: ["beneficiary", "iban"],
  MP11: ["paymentCode"],
  MP12: ["paymentCode"],
  MP18: ["paymentCode"],
  MP19: ["iban", "paymentCode"],
  MP20: ["iban", "paymentCode"],
  MP23: ["paymentCode"],
};

export function getPaymentDetailsFieldsForMethod(paymentMethod: PaymentMethodValue | ""): readonly PaymentDetailsField[] {
  if (!paymentMethod) return [];
  return PAYMENT_DETAILS_FIELDS_BY_METHOD[paymentMethod] ?? [];
}

export function getRequiredPaymentDetailsFieldsForMethod(paymentMethod: PaymentMethodValue | ""): readonly PaymentDetailsField[] {
  if (!paymentMethod) return [];
  return PAYMENT_DETAILS_REQUIRED_FIELDS_BY_METHOD[paymentMethod] ?? [];
}

const toNullOrTrimmed = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
};

export function normalizePaymentDetails(
  values: Partial<Record<PaymentDetailsField, unknown>> | null | undefined
): PaymentDetails {
  const normalizedIbanRaw = toNullOrTrimmed(values?.iban);
  const normalizedBicRaw = toNullOrTrimmed(values?.bic);
  const normalizedAbiRaw = toNullOrTrimmed(values?.abi);
  const normalizedCabRaw = toNullOrTrimmed(values?.cab);

  const normalizedIban = normalizedIbanRaw ? normalizedIbanRaw.replace(/\s+/g, "").toUpperCase() : null;
  const normalizedBic = normalizedBicRaw ? normalizedBicRaw.toUpperCase() : null;
  const normalizedAbi = normalizedAbiRaw ? normalizedAbiRaw.replace(/\D+/g, "").slice(0, 5) : null;
  const normalizedCab = normalizedCabRaw ? normalizedCabRaw.replace(/\D+/g, "").slice(0, 5) : null;

  return {
    beneficiary: toNullOrTrimmed(values?.beneficiary),
    financialInstitution: toNullOrTrimmed(values?.financialInstitution),
    iban: normalizedIban,
    abi: normalizedAbi,
    cab: normalizedCab,
    bic: normalizedBic,
    paymentCode: toNullOrTrimmed(values?.paymentCode),
    postalOfficeCode: toNullOrTrimmed(values?.postalOfficeCode),
  };
}

export const CLIENT_TYPE_VALUES = ["private", "company", "public_administration"] as const;

export type ClientTypeValue = (typeof CLIENT_TYPE_VALUES)[number];

export const ALLOWED_ATTACHMENT_EXTENSIONS = [
  ".pdf",
  ".xml",
  ".txt",
  ".csv",
  ".jpg",
  ".jpeg",
  ".png",
  ".tif",
  ".tiff",
  ".docx",
  ".xlsx",
  ".zip",
] as const;

export const ALLOWED_ATTACHMENT_ACCEPT = ALLOWED_ATTACHMENT_EXTENSIONS.join(",");

export interface InvoiceClientForm {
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

export const paymentMethodLabels: Record<"it" | "en", Record<PaymentMethodValue, string>> = {
  it: {
    MP01: "Contanti (presso l'esercente)",
    MP02: "Assegno",
    MP03: "Assegno circolare",
    MP04: "Contanti presso Tesoreria (per PA)",
    MP05: "Bonifico",
    MP06: "Vaglia cambiario",
    MP07: "Bollettino bancario",
    MP08: "Carta di pagamento (incluse carta di credito, PayPal, ecc.)",
    MP09: "RID (Rapporti Interbancari Diretti)",
    MP10: "RID veloce",
    MP11: "Riba (Ricevuta bancaria)",
    MP12: "MAV (Mediante Avviso)",
    MP13: "Quietanza erario (stato/enti pubblici)",
    MP14: "Giroconto su conti di contabilità speciale",
    MP15: "Domiciliazione bancaria",
    MP16: "Domiciliazione bancaria",
    MP17: "Domiciliazione postale",
    MP18: "Bollettino di c/c postale",
    MP19: "SEPA Direct Debit (SDD) - FAST",
    MP20: "SEPA Direct Debit (SDD) - B2B",
    MP21: "Tratta",
    MP22: "Tratta telefonica",
    MP23: "Pagamento su PagoPA",
  },
  en: {
    MP01: "Cash (at merchant)",
    MP02: "Cheque",
    MP03: "Cashier's cheque",
    MP04: "Cash at treasury (for PA)",
    MP05: "Bank transfer",
    MP06: "Bill of exchange",
    MP07: "Bank slip",
    MP08: "Payment card (including credit card, PayPal, etc.)",
    MP09: "Direct debit (RID)",
    MP10: "Fast direct debit",
    MP11: "Bank receipt (RIBA)",
    MP12: "MAV notice payment",
    MP13: "Treasury receipt (state/public bodies)",
    MP14: "Transfer on special accounting accounts",
    MP15: "Bank direct debit",
    MP16: "Bank direct debit",
    MP17: "Postal direct debit",
    MP18: "Postal account slip",
    MP19: "SEPA Direct Debit (SDD) - FAST",
    MP20: "SEPA Direct Debit (SDD) - B2B",
    MP21: "Bill of exchange",
    MP22: "Phone bill of exchange",
    MP23: "PagoPA payment",
  },
};

export interface InvoiceLineForm {
  description: string;
  quantity: number;
  unitMeasure: string;
  unitPrice: number;
  vatRate: number;
  nature: NaturaValue | "";
}

export interface InvoiceAttachmentPayload {
  fileName: string;
  mimeType: string;
  contentBase64: string;
  size: number;
}

export const RELATED_DOCUMENT_TYPE_VALUES = [
  "DatiOrdineAcquisto",
  "DatiContratto",
  "DatiConvenzione",
  "DatiRicezione",
  "DatiFattureCollegate",
  "DatiDDT",
] as const;

export type RelatedDocumentTypeValue = (typeof RELATED_DOCUMENT_TYPE_VALUES)[number];

export const relatedDocumentTypeLabels: Record<"it" | "en", Record<RelatedDocumentTypeValue, string>> = {
  it: {
    DatiOrdineAcquisto: "Ordine d'acquisto",
    DatiContratto: "Contratto",
    DatiConvenzione: "Convenzione",
    DatiRicezione: "Ricezione",
    DatiFattureCollegate: "Fatture collegate",
    DatiDDT: "DDT",
  },
  en: {
    DatiOrdineAcquisto: "Purchase order",
    DatiContratto: "Contract",
    DatiConvenzione: "Agreement",
    DatiRicezione: "Receipt",
    DatiFattureCollegate: "Linked invoices",
    DatiDDT: "DDT",
  },
};

export interface InvoiceDDTForm {
  numeroDDT: string;
  dataDDT: string;
  riferimentoNumeroLinea: number[];
}

export interface InvoiceDocumentForm {
  file: InvoiceAttachmentPayload | null;
  relatedDocumentType: RelatedDocumentTypeValue | "";
  idDocumento: string;
  riferimentoNumeroLinea: string[];
  data: string;
  numItem: string;
  codiceCommessaConvenzione: string;
  codiceCUP: string;
  codiceCIG: string;
  advancedOpen: boolean;
}

export interface InvoiceDocumentPayload {
  file?: InvoiceAttachmentPayload;
  relatedDocumentType?: RelatedDocumentTypeValue;
  idDocumento?: string;
  riferimentoNumeroLinea?: number[];
  data?: string;
  numItem?: string;
  codiceCommessaConvenzione?: string;
  codiceCUP?: string;
  codiceCIG?: string;
}

export interface InvoiceFormValues {
  invoiceNumber: string;
  issueDate: string;
  currency: string;
  documentType: TipoDocumentoValue;
  paymentMethod: PaymentMethodValue | "";
  client: InvoiceClientForm;
  lines: InvoiceLineForm[];
  attachments: InvoiceAttachmentPayload[];
  documents?: InvoiceDocumentForm[];
  ddt?: InvoiceDDTForm[];
  esigibilita_iva?: "I" | "S";
  paymentDetails?: PaymentDetails | null;
  savePaymentProfile?: boolean;
}

export interface InvoiceLineErrorMap {
  description?: string;
  quantity?: string;
  unitMeasure?: string;
  unitPrice?: string;
  vatRate?: string;
  nature?: string;
}

// Currency options
export const currencyOptions = ["EUR", "USD", "GBP", "CHF"] as const;

// VAT preset options
export const VAT_PRESET_OPTIONS = [
  { value: "22", label: "IVA 22", vatRate: 22 },
  { value: "10", label: "IVA 10", vatRate: 10 },
  { value: "5", label: "IVA 5", vatRate: 5 },
  { value: "4", label: "IVA 4", vatRate: 4 },
] as const;

// Document type labels
export const documentTypeLabels: Record<
  "it" | "en",
  Record<TipoDocumentoValue, string>
> = {
  it: {
    TD01: "Fattura",
    TD02: "Acconto / anticipo su fattura",
    TD03: "Acconto / anticipo su parcella",
    TD04: "Nota di credito",
    TD05: "Nota di debito",
    TD06: "Parcella",
    TD07: "Fattura semplificata",
    TD08: "Nota di credito semplificata",
    TD09: "Nota di debito semplificata",
    TD16: "Reverse charge interno",
    TD17: "Acquisto servizi dall'estero",
    TD18: "Acquisto beni intracomunitari",
    TD19: "Acquisto beni ex art. 17 c.2",
    TD20: "Autofattura per regolarizzazione",
    TD21: "Autofattura per splafonamento",
    TD22: "Estrazione beni da Deposito IVA",
    TD23: "Estrazione beni da Deposito IVA con versamento IVA",
    TD24: "Fattura differita lett. a)",
    TD25: "Fattura differita lett. b)",
    TD26: "Cessione beni ammortizzabili",
    TD27: "Autoconsumo / cessioni gratuite",
    TD28: "Acquisti da San Marino con IVA",
  },
  en: {
    TD01: "Invoice",
    TD02: "Advance payment on invoice",
    TD03: "Advance payment on fee note",
    TD04: "Credit note",
    TD05: "Debit note",
    TD06: "Fee note",
    TD07: "Simplified invoice",
    TD08: "Simplified credit note",
    TD09: "Simplified debit note",
    TD16: "Internal reverse charge integration",
    TD17: "Services purchase from abroad",
    TD18: "Intra-EU goods purchase",
    TD19: "Goods purchase under art. 17 c.2",
    TD20: "Self-invoice for adjustment",
    TD21: "Self-invoice for overshipment",
    TD22: "Goods extraction from VAT warehouse",
    TD23: "Goods extraction from VAT warehouse with VAT payment",
    TD24: "Deferred invoice lit. a)",
    TD25: "Deferred invoice lit. b)",
    TD26: "Sale of depreciable goods",
    TD27: "Self-consumption / free supplies",
    TD28: "Purchases from San Marino with VAT",
  },
};

// Nature labels
export const natureLabels: Record<"it" | "en", Record<NaturaValue, string>> = {
  it: {
    N1: "Escluse ex art. 15",
    "N2.1": "Non soggette art. 7-7 septies",
    "N2.2": "Non soggette - altri casi",
    "N3.1": "Non imponibili - esportazioni",
    "N3.2": "Non imponibili - cessioni intracomunitarie",
    "N3.3": "Non imponibili - cessioni verso San Marino",
    "N3.4": "Non imponibili - operazioni assimilate",
    "N3.5": "Non imponibili - dichiarazioni d'intento",
    "N3.6": "Non imponibili - altre operazioni",
    N4: "Esenti",
    N5: "Regime del margine / IVA non esposta",
    "N6.1": "Reverse charge - rottami",
    "N6.2": "Reverse charge - oro e argento",
    "N6.3": "Reverse charge - subappalto edile",
    "N6.4": "Reverse charge - fabbricati",
    "N6.5": "Reverse charge - telefoni cellulari",
    "N6.6": "Reverse charge - prodotti elettronici",
    "N6.7": "Reverse charge - comparto edile",
    "N6.8": "Reverse charge - settore energetico",
    "N6.9": "Reverse charge - altri casi",
    N7: "IVA assolta in altro stato UE",
  },
  en: {
    N1: "Excluded under art. 15",
    "N2.1": "Outside VAT scope art. 7-7 septies",
    "N2.2": "Outside VAT scope - other cases",
    "N3.1": "Non-taxable - exports",
    "N3.2": "Non-taxable - intra-EU supplies",
    "N3.3": "Non-taxable - supplies to San Marino",
    "N3.4": "Non-taxable - assimilated supplies",
    "N3.5": "Non-taxable - intent declarations",
    "N3.6": "Non-taxable - other operations",
    N4: "Exempt",
    N5: "Margin scheme / VAT not shown",
    "N6.1": "Reverse charge - scrap materials",
    "N6.2": "Reverse charge - gold and silver",
    "N6.3": "Reverse charge - construction subcontracting",
    "N6.4": "Reverse charge - buildings",
    "N6.5": "Reverse charge - mobile phones",
    "N6.6": "Reverse charge - electronic products",
    "N6.7": "Reverse charge - construction sector",
    "N6.8": "Reverse charge - energy sector",
    "N6.9": "Reverse charge - other cases",
    N7: "VAT settled in another EU state",
  },
};

export interface InvoiceFormPayloadLine {
  numberLine: number;
  description: string;
  quantity: number;
  unitMeasure?: string;
  unitPrice: number;
  lineTotal: number;
  vatRate: number;
  nature?: NaturaValue;
}

export interface InvoiceSubmissionPayload {
  mode: 0 | 1;
  invoiceNumber: string;
  issueDate: string;
  currency: string;
  documentType: TipoDocumentoValue;
  paymentMethod: PaymentMethodValue;
  client: InvoiceClientForm;
  lines: InvoiceFormPayloadLine[];
  subtotal: number;
  vatTotal: number;
  total: number;
  esigibilitaIva: "I" | "S";
  paymentDetails: PaymentDetails | null;
  savePaymentProfile: boolean;
  attachments?: InvoiceAttachmentPayload[];
  documents?: InvoiceDocumentPayload[];
  ddt?: Array<{
    numeroDDT: string;
    dataDDT: string;
    riferimentoNumeroLinea?: number[];
  }>;
}

const invoiceNumberSuffix = /^(.*?)(\d+)$/;

const DEFAULT_PRIVATE_PEC_OR_RECIPIENT = "0000000";

export function createNextInvoiceNumber(lastInvoiceNumber?: string | number | null) {
  if (lastInvoiceNumber === undefined || lastInvoiceNumber === null) return "";

  if (typeof lastInvoiceNumber === "number" && Number.isFinite(lastInvoiceNumber)) {
    return String(lastInvoiceNumber + 1);
  }

  const normalized = String(lastInvoiceNumber).trim();
  if (!normalized) return "";

  const match = normalized.match(invoiceNumberSuffix);
  if (!match) {
    return `${normalized}-1`;
  }

  const prefix = match[1];
  const digits = match[2];
  const nextNumber = String(Number(digits) + 1).padStart(digits.length, "0");
  return `${prefix}${nextNumber}`;
}

export function getFileExtension(fileName: string) {
  const normalized = fileName.trim().toLowerCase();
  const index = normalized.lastIndexOf(".");
  return index >= 0 ? normalized.slice(index) : "";
}

export function isAllowedAttachmentFile(file: Pick<File, "name" | "type">) {
  const extension = getFileExtension(file.name);
  return ALLOWED_ATTACHMENT_EXTENSIONS.includes(extension as (typeof ALLOWED_ATTACHMENT_EXTENSIONS)[number]);
}

export async function fileToBase64(file: File): Promise<InvoiceAttachmentPayload> {
  const contentBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read file"));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Unable to read file"));
        return;
      }

      const commaIndex = result.indexOf(",");
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.readAsDataURL(file);
  });

  return {
    fileName: file.name,
    mimeType: file.type || "application/octet-stream",
    contentBase64,
    size: file.size,
  };
}

export function normalizeInvoiceClient(client: InvoiceClientForm): InvoiceClientForm {
  const trimmedClientType = client.clientType;
  const pec = client.pec.trim();
  const recipientCode = client.recipientCode.trim();

  return {
    clientType: trimmedClientType,
    firstName: client.firstName.trim(),
    lastName: client.lastName.trim(),
    companyName: client.companyName.trim(),
    vatNumber: client.vatNumber.trim(),
    taxCode: client.taxCode.trim(),
    address: client.address.trim(),
    city: client.city.trim(),
    postalCode: client.postalCode.trim(),
    province: client.province.trim(),
    country: client.country.trim(),
    pec: trimmedClientType === "private" ? pec || DEFAULT_PRIVATE_PEC_OR_RECIPIENT : pec,
    recipientCode: trimmedClientType === "private" ? recipientCode || DEFAULT_PRIVATE_PEC_OR_RECIPIENT : recipientCode,
  };
}

export function extractLastInvoiceNumber(payload: unknown): string | null {
  const seen = new WeakSet<object>();

  const visit = (value: unknown): string | null => {

    if (Array.isArray(value)) {
      for (const item of value) {
        const found = visit(item);
        if (found) return found;
      }
      return null;
    }

    if (value === null || typeof value !== "object") return null;
    if (seen.has(value)) return null;
    seen.add(value);

    const record = value as Record<string, unknown>;
    for (const key of ["last_invoice_number", "lastInvoiceNumber"] as const) {
      const direct = record[key];
      if (typeof direct === "string") {
        const trimmed = direct.trim();
        if (trimmed) return trimmed;
      }
      if (typeof direct === "number" && Number.isFinite(direct)) {
        return String(direct);
      }
    }

    for (const nested of Object.values(record)) {
      const found = visit(nested);
      if (found) return found;
    }

    return null;
  };

  return visit(payload);
}

export async function resolveNextInvoiceNumber(token?: string) {
  const response = await apiGet<unknown>(ENDPOINTS.invoices, undefined, token);
  const lastInvoiceNumber = extractLastInvoiceNumber(response);
  return lastInvoiceNumber ? createNextInvoiceNumber(lastInvoiceNumber) : "";
}

export function buildInvoiceSubmissionPayload(values: InvoiceFormValues, mode: 0 | 1): InvoiceSubmissionPayload {
  const client = normalizeInvoiceClient(values.client);
  const paymentMethod = (() => {
    if (!values.paymentMethod || !PAYMENT_METHOD_VALUES.includes(values.paymentMethod as PaymentMethodValue)) {
      throw new Error("Payment method is required");
    }
    return values.paymentMethod;
  })();

  const ddtPayload = (values.ddt ?? [])
    .map((ddtItem) => {
      const trimmedNumeroDDT = ddtItem.numeroDDT.trim();
      const trimmedDataDDT = ddtItem.dataDDT.trim();
      const parsedLines = ddtItem.riferimentoNumeroLinea
        .map((item) => Number.parseInt(String(item).trim(), 10))
        .filter((item) => Number.isInteger(item) && item > 0);

      if (!trimmedNumeroDDT || !trimmedDataDDT) return null;

      return {
        numeroDDT: trimmedNumeroDDT,
        dataDDT: trimmedDataDDT,
        ...(parsedLines.length > 0 ? { riferimentoNumeroLinea: parsedLines } : {}),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const documents = (values.documents ?? [])
    .map((document) => {
      const trimmedIdDocumento = document.idDocumento.trim();
      const trimmedData = document.data.trim();
      const trimmedNumItem = document.numItem.trim();
      const trimmedCodiceCommessaConvenzione = document.codiceCommessaConvenzione.trim();
      const trimmedCodiceCUP = document.codiceCUP.trim();
      const trimmedCodiceCIG = document.codiceCIG.trim();
      const parsedLines = document.riferimentoNumeroLinea
        .map((item) => Number.parseInt(item.trim(), 10))
        .filter((item) => Number.isInteger(item) && item > 0);

      const payload: InvoiceDocumentPayload = {};

      if (document.file) payload.file = document.file;
      if (document.relatedDocumentType) payload.relatedDocumentType = document.relatedDocumentType;
      if (trimmedIdDocumento) payload.idDocumento = trimmedIdDocumento;
      if (parsedLines.length > 0) payload.riferimentoNumeroLinea = parsedLines;
      if (trimmedData) payload.data = trimmedData;
      if (trimmedNumItem) payload.numItem = trimmedNumItem;
      if (trimmedCodiceCommessaConvenzione) payload.codiceCommessaConvenzione = trimmedCodiceCommessaConvenzione;
      if (trimmedCodiceCUP) payload.codiceCUP = trimmedCodiceCUP;
      if (trimmedCodiceCIG) payload.codiceCIG = trimmedCodiceCIG;

      return payload;
    })
    .filter((document) =>
      Boolean(
        document.file ||
          document.relatedDocumentType ||
          document.idDocumento ||
          (document.riferimentoNumeroLinea?.length ?? 0) > 0 ||
          document.data ||
          document.numItem ||
          document.codiceCommessaConvenzione ||
          document.codiceCUP ||
          document.codiceCIG
      )
    );

  const attachments = values.attachments.length
    ? values.attachments
    : documents.flatMap((document) => (document.file ? [document.file] : []));

  const lines = values.lines.map((line, index) => {
    const lineTotal = Number((line.quantity * line.unitPrice).toFixed(2));
    return {
      numberLine: index + 1,
      description: line.description.trim(),
      quantity: line.quantity,
      unitMeasure: line.unitMeasure.trim() || undefined,
      unitPrice: Number(line.unitPrice.toFixed(2)),
      lineTotal,
      vatRate: Number(line.vatRate.toFixed(2)),
      nature: line.nature || undefined,
    };
  });

  const subtotal = Number(lines.reduce((sum, line) => sum + line.lineTotal, 0).toFixed(2));
  const vatTotal = Number(
    lines.reduce((sum, line) => sum + (line.lineTotal * line.vatRate) / 100, 0).toFixed(2)
  );

  const total = Number((subtotal + vatTotal).toFixed(2));
  const paymentDetailsFields = getPaymentDetailsFieldsForMethod(paymentMethod);
  const paymentDetails =
    paymentDetailsFields.length === 0
      ? null
      : normalizePaymentDetails(values.paymentDetails ?? null);

  return {
    mode,
    invoiceNumber: values.invoiceNumber.trim(),
    issueDate: values.issueDate,
    currency: values.currency,
    documentType: values.documentType,
    paymentMethod,
    client,
    lines,
    subtotal,
    vatTotal,
    total,
    esigibilitaIva: values.esigibilita_iva ?? "I",
    paymentDetails,
    savePaymentProfile: values.savePaymentProfile === true,
    ...(attachments.length ? { attachments } : {}),
    ...(documents.length ? { documents } : {}),
    ...(ddtPayload.length ? { ddt: ddtPayload } : {}),
  };
}


void ALLOWED_ATTACHMENT_ACCEPT;
void paymentMethodLabels;
void createNextInvoiceNumber;
void isAllowedAttachmentFile;
void fileToBase64;
void extractLastInvoiceNumber;
void resolveNextInvoiceNumber;
void buildInvoiceSubmissionPayload;
