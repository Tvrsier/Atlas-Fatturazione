import { beforeAll, describe, expect, it } from "vitest";
import { apiPostWithHeaders, buildUrl, ENDPOINTS } from "@/lib/api";
import {
  NATURA_VALUES,
  TIPO_DOCUMENTO_VALUES,
  buildInvoiceSubmissionPayload,
  type InvoiceAttachmentPayload,
  type InvoiceFormValues,
  type NaturaValue,
} from "@/lib/invoice";

const TEST_HEADER = { "Invoice-Form-Test": "true" };
const TEST_TOKEN = "test-token";

const baseForm = (): InvoiceFormValues => ({
  invoiceNumber: "2026-0001",
  issueDate: "2026-05-21",
  currency: "EUR",
  documentType: "TD01",
  // MP01 is deliberately neutral: document/VAT tests must not depend on bank-transfer fields.
  paymentMethod: "MP01",
  client: {
    clientType: "company",
    firstName: "",
    lastName: "",
    companyName: "Demo S.r.l.",
    vatNumber: "12345678901",
    taxCode: "01234567890",
    address: "Via Roma 1",
    city: "Milano",
    postalCode: "20100",
    province: "MI",
    country: "IT",
    pec: "demo@pec.it",
    recipientCode: "ABC1234",
  },
  lines: [
    {
      description: "Servizio demo",
      quantity: 1,
      unitMeasure: "pz",
      unitPrice: 100,
      vatRate: 22,
      nature: "",
    },
  ],
  attachments: [],
});

const base64Attachment = (): InvoiceAttachmentPayload => ({
  fileName: "allegato.pdf",
  mimeType: "application/pdf",
  contentBase64: "cGRm",
  size: 3,
});

const optionalMutations: Array<{
  name: string;
  apply: (form: InvoiceFormValues) => void;
}> = [
  {
    name: "cliente privato",
    apply: (form) => {
      form.client = {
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
      };
    },
  },
  {
    name: "allegato base64",
    apply: (form) => {
      form.attachments = [base64Attachment()];
    },
  },
  {
    name: "unitMeasure vuota",
    apply: (form) => {
      form.lines[0].unitMeasure = "";
    },
  },
  {
    name: "seconda riga fattura",
    apply: (form) => {
      form.lines.push({
        description: "Seconda riga",
        quantity: 2,
        unitMeasure: "h",
        unitPrice: 50,
        vatRate: 22,
        nature: "",
      });
    },
  },
];

const vatPresets = [22, 10, 5, 4] as const;
const natureSamples = [...NATURA_VALUES] as NaturaValue[];

function buildPayloadFromVat(vatRate: number) {
  const form = baseForm();
  form.lines[0].vatRate = vatRate;
  form.lines[0].nature = "";
  return buildInvoiceSubmissionPayload(form, 0);
}

function buildPayloadFromNature(nature: NaturaValue) {
  const form = baseForm();
  form.lines[0].vatRate = 0;
  form.lines[0].nature = nature;
  return buildInvoiceSubmissionPayload(form, 0);
}

describe("POST /invoices integration contract", () => {
  beforeAll(async () => {
    try {
      const response = await fetch(buildUrl("/openapi.json"));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      throw new Error(
        `Backend integration prerequisite unavailable at ${buildUrl("")}. ` +
        `Start FastAPI with SCOPE=dev before running npm run test:integration. Cause: ${String(error)}`
      );
    }
  });

  it.each(TIPO_DOCUMENTO_VALUES)("costruisce e invia il payload per il documentType %s", async (documentType) => {
    const form = baseForm();
    form.documentType = documentType;
    const payload = buildInvoiceSubmissionPayload(form, 0);
    const response = await apiPostWithHeaders(ENDPOINTS.invoices, payload, TEST_TOKEN, TEST_HEADER);

    expect(response).toBeDefined();
  });

  it.each(vatPresets)("invio con preset IVA %s nel campo natura", async (vatRate) => {
    const payload = buildPayloadFromVat(vatRate);
    const response = await apiPostWithHeaders(ENDPOINTS.invoices, payload, TEST_TOKEN, TEST_HEADER);

    expect(response).toBeDefined();
  });

  it.each(natureSamples)("invio con natura %s nel campo natura", async (nature) => {
    const payload = buildPayloadFromNature(nature);
    const response = await apiPostWithHeaders(ENDPOINTS.invoices, payload, TEST_TOKEN, TEST_HEADER);

    expect(response).toBeDefined();
  });

  it.each(optionalMutations)("testa il campo opzionale: %s", async ({ name, apply }) => {
    const form = baseForm();
    apply(form);
    const payload = buildInvoiceSubmissionPayload(form, 0);

    const response = await apiPostWithHeaders(ENDPOINTS.invoices, payload, TEST_TOKEN, TEST_HEADER);
    expect(response).toBeDefined();
  });

  it("accetta un bonifico con beneficiario e IBAN validi", async () => {
    const form = baseForm();
    form.paymentMethod = "MP05";
    form.paymentDetails = {
      beneficiary: "Atlas Fatturazione SRL",
      iban: "IT60X0542811101000000123456",
    };
    const payload = buildInvoiceSubmissionPayload(form, 0);

    const response = await apiPostWithHeaders(ENDPOINTS.invoices, payload, TEST_TOKEN, TEST_HEADER);

    expect(response).toBeDefined();
  });

  it("copre la combinazione base iva/natura richiesta dal contratto", async () => {
    const ivaPayload = buildPayloadFromVat(22);
    const naturePayload = buildPayloadFromNature("N1");

    expect(ivaPayload.lines[0].vatRate).toBe(22);
    expect(ivaPayload.lines[0].nature).toBeUndefined();
    expect(naturePayload.lines[0].vatRate).toBe(0);
    expect(naturePayload.lines[0].nature).toBe("N1");

    const ivaResponse = await apiPostWithHeaders(ENDPOINTS.invoices, ivaPayload, TEST_TOKEN, TEST_HEADER);
    const natureResponse = await apiPostWithHeaders(ENDPOINTS.invoices, naturePayload, TEST_TOKEN, TEST_HEADER);

    expect(ivaResponse).toBeDefined();
    expect(natureResponse).toBeDefined();
  });
});
