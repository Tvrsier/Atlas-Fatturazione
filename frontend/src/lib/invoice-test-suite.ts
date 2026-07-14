import { apiPost, ENDPOINTS } from "@/lib/api";
import {
  buildInvoiceSubmissionPayload,
  createNextInvoiceNumber,
  resolveNextInvoiceNumber,
  type InvoiceDocumentForm,
  type InvoiceFormValues,
  type InvoiceSubmissionPayload,
} from "@/lib/invoice";

export interface InvoiceTestSuiteCase {
  id: string;
  label: string;
  description: string;
  mode: 0 | 1;
  buildValues: (invoiceNumber: string) => InvoiceFormValues;
}

export interface InvoiceTestSuiteExecution {
  testCase: InvoiceTestSuiteCase;
  invoiceNumber: string;
  payload: InvoiceSubmissionPayload | null;
  success: boolean;
  response: unknown;
  error?: string;
}

export interface InvoiceTestSuiteRunResult {
  baseInvoiceNumber: string;
  executions: InvoiceTestSuiteExecution[];
}

const baseClient = (): InvoiceFormValues["client"] => ({
  clientType: "private",
  firstName: "Mario",
  lastName: "Rossi",
  companyName: "",
  vatNumber: "",
  taxCode: "RSSMRA80A01H501U",
  address: "Via Roma 1",
  city: "Roma",
  postalCode: "00100",
  province: "RM",
  country: "IT",
  pec: "",
  recipientCode: "",
});

const baseLine = (): InvoiceFormValues["lines"][number] => ({
  description: "Servizio A",
  quantity: 1,
  unitMeasure: "pz",
  unitPrice: 100,
  vatRate: 22,
  nature: "",
});

const doc = (overrides: Partial<InvoiceDocumentForm> = {}): InvoiceDocumentForm => ({
  file: null,
  relatedDocumentType: "",
  idDocumento: "",
  riferimentoNumeroLinea: [],
  data: "",
  numItem: "",
  codiceCommessaConvenzione: "",
  codiceCUP: "",
  codiceCIG: "",
  advancedOpen: true,
  ...overrides,
});

const form = (invoiceNumber: string): InvoiceFormValues => ({
  invoiceNumber,
  issueDate: "2026-05-15",
  currency: "EUR",
  documentType: "TD01",
  paymentMethod: "MP05",
  client: baseClient(),
  lines: [baseLine()],
  attachments: [],
  documents: [],
});

const addDocument = (values: InvoiceFormValues, document: InvoiceDocumentForm) => {
  values.documents = [...(values.documents ?? []), document];
};

const refs = (...values: number[]) => values.map(String);

const test1 = (invoiceNumber: string): InvoiceFormValues => form(invoiceNumber);

const test2 = (invoiceNumber: string): InvoiceFormValues => form(invoiceNumber);

const test3 = (invoiceNumber: string): InvoiceFormValues => {
  const values = form(invoiceNumber);
  addDocument(values, doc({ relatedDocumentType: "DatiOrdineAcquisto", idDocumento: "ORD-001" }));
  return values;
};

const test4 = (invoiceNumber: string): InvoiceFormValues => {
  const values = form(invoiceNumber);
  addDocument(values, doc({ relatedDocumentType: "DatiOrdineAcquisto", idDocumento: "ORD-001" }));
  return values;
};

const test5 = (invoiceNumber: string): InvoiceFormValues => {
  const values = form(invoiceNumber);
  addDocument(values, doc({
    relatedDocumentType: "DatiOrdineAcquisto",
    idDocumento: "ORD-001",
    data: "2026-05-15",
    numItem: "ITEM-1",
    riferimentoNumeroLinea: refs(1, 2, 3),
    codiceCommessaConvenzione: "COMM-1",
    codiceCUP: "CUP12345678",
    codiceCIG: "CIG12345678",
  }));
  return values;
};

const test5_1 = (invoiceNumber: string): InvoiceFormValues => {
  const values = test5(invoiceNumber);
  return values;
};

const test6 = (invoiceNumber: string): InvoiceFormValues => {
  const values = form(invoiceNumber);
  addDocument(values, doc({ relatedDocumentType: "DatiOrdineAcquisto", idDocumento: "ORD-001", riferimentoNumeroLinea: refs(1, 2, 3) }));
  return values;
};

const test7 = (invoiceNumber: string): InvoiceFormValues => {
  const values = form(invoiceNumber);
  addDocument(values, doc({ relatedDocumentType: "DatiOrdineAcquisto", idDocumento: "ORD-A" }));
  addDocument(values, doc({ relatedDocumentType: "DatiOrdineAcquisto", idDocumento: "ORD-B" }));
  return values;
};

const test8 = (invoiceNumber: string): InvoiceFormValues => {
  const values = form(invoiceNumber);
  addDocument(values, doc({ relatedDocumentType: "DatiOrdineAcquisto", idDocumento: "ORD-001" }));
  addDocument(values, doc({ relatedDocumentType: "DatiContratto", idDocumento: "CTR-001" }));
  addDocument(values, doc({ relatedDocumentType: "DatiConvenzione", idDocumento: "CONV-001" }));
  addDocument(values, doc({ relatedDocumentType: "DatiRicezione", idDocumento: "RIC-001" }));
  addDocument(values, doc({ relatedDocumentType: "DatiFattureCollegate", idDocumento: "FC-001" }));
  return values;
};

const test9 = (invoiceNumber: string): InvoiceFormValues => {
  const values = form(invoiceNumber);
  addDocument(values, doc({ relatedDocumentType: "DatiOrdineAcquisto", idDocumento: "ORD-UI-001" }));
  return values;
};

const test10 = (invoiceNumber: string): InvoiceFormValues => {
  const values = form(invoiceNumber);
  values.documentType = "TD24";
  addDocument(values, doc({ relatedDocumentType: "DatiOrdineAcquisto", idDocumento: "ORD-2026-010", riferimentoNumeroLinea: refs(1) }));
  return values;
};

const bonus = (invoiceNumber: string): InvoiceFormValues => {
  const values = form(invoiceNumber);
  addDocument(values, doc({ relatedDocumentType: "DatiOrdineAcquisto", idDocumento: "ORD-2026-001" }));
  addDocument(values, doc({ relatedDocumentType: "DatiContratto", idDocumento: "CTR-2026-005" }));
  addDocument(values, doc({ relatedDocumentType: "DatiFattureCollegate", idDocumento: "FC-2025-155" }));
  return values;
};

const invoiceTestSuite: InvoiceTestSuiteCase[] = [
  { id: "Test ID 1", label: "Test 1 - Fattura semplice senza documenti", description: "TD01, cliente privato, 1 riga, nessun documento correlato e nessun allegato", mode: 0, buildValues: test1 },
  { id: "Test ID 2", label: "Test 2 - Solo allegato (manuale)", description: "TD01 senza file nel runner; allegato da provare manualmente", mode: 0, buildValues: test2 },
  { id: "Test ID 3", label: "Test 3 - Ordine acquisto senza file", description: "Ordine d'acquisto senza allegato", mode: 0, buildValues: test3 },
  { id: "Test ID 4", label: "Test 4 - Ordine acquisto (manuale file)", description: "Ordine d'acquisto senza file nel runner; allegato da provare manualmente", mode: 0, buildValues: test4 },
  { id: "Test ID 5", label: "Test 5 - Tutti i campi ordine acquisto", description: "Ordine d'acquisto con tutti i campi compresi i riferimenti linea", mode: 0, buildValues: test5 },
  { id: "Test ID 5.1", label: "Test 5.1 - Ordine acquisto (manuale file)", description: "Come il Test 5 ma senza file nel runner", mode: 0, buildValues: test5_1 },
  { id: "Test ID 6", label: "Test 6 - Più riferimenti linea", description: "Tre riferimenti linea nello stesso documento", mode: 0, buildValues: test6 },
  { id: "Test ID 7", label: "Test 7 - Due documenti dello stesso tipo", description: "Due DatiOrdineAcquisto senza sovrascrittura", mode: 0, buildValues: test7 },
  { id: "Test ID 8", label: "Test 8 - Tipi diversi", description: "Ordine, contratto, convenzione, ricezione e fattura collegata", mode: 0, buildValues: test8 },
  { id: "Test ID 9", label: "Test 9 - Documento correlato valido", description: "Documento correlato con IdDocumento e riferimento linea", mode: 1, buildValues: test9 },
  { id: "Test ID 10", label: "Test 10 - Caso reale TD24", description: "TD24 con ordine acquisto valido", mode: 0, buildValues: test10 },
  { id: "Test ID Bonus", label: "Test bonus - Suite completa (manuale file)", description: "Ordine, contratto e fattura collegata; allegato da provare manualmente", mode: 0, buildValues: bonus },
];

export async function runInvoiceTestSuite(token?: string): Promise<InvoiceTestSuiteRunResult> {
  const baseInvoiceNumber = await resolveNextInvoiceNumber(token);

  if (!baseInvoiceNumber) {
    throw new Error("Impossibile determinare un invoice number univoco per la test suite");
  }

  const executions: InvoiceTestSuiteExecution[] = [];
  let currentInvoiceNumber = baseInvoiceNumber;

  for (const testCase of invoiceTestSuite) {
    try {
      const values = {
        ...testCase.buildValues(currentInvoiceNumber),
        invoiceNumber: currentInvoiceNumber,
      } satisfies InvoiceFormValues;
      const payload = buildInvoiceSubmissionPayload(values, testCase.mode);
      const response = await apiPost(ENDPOINTS.invoices, payload, token);
      executions.push({
        testCase,
        invoiceNumber: currentInvoiceNumber,
        payload,
        success: true,
        response,
      });
    } catch (error) {
      executions.push({
        testCase,
        invoiceNumber: currentInvoiceNumber,
        payload: null,
        success: false,
        response: null,
        error: error instanceof Error ? error.message : String(error),
      });
    }

    currentInvoiceNumber = createNextInvoiceNumber(currentInvoiceNumber);
  }

  return { baseInvoiceNumber, executions };
}
