import { describe, expect, it } from "vitest";
import {
  buildInvoiceSubmissionPayload,
  createNextInvoiceNumber,
  extractLastInvoiceNumber,
  isAllowedAttachmentFile,
  type InvoiceFormValues,
} from "@/lib/invoice";

describe("invoice helpers", () => {
  it("incrementa correttamente un numero fattura con zeri iniziali", () => {
    expect(createNextInvoiceNumber("2024-092")).toBe("2024-093");
  });

  it("incrementa correttamente un prefisso misto testo-numero", () => {
    expect(createNextInvoiceNumber("INV-009")).toBe("INV-010");
  });

  it("estrae last_invoice_number anche da payload annidati", () => {
    expect(
      extractLastInvoiceNumber({ data: [{ id: "A1" }], meta: { last_invoice_number: "2024-099" } })
    ).toBe("2024-099");
  });

  it("accetta solo allegati con estensioni supportate", () => {
    expect(isAllowedAttachmentFile({ name: "allegato.pdf", type: "application/pdf" })).toBe(true);
    expect(isAllowedAttachmentFile({ name: "allegato.exe", type: "application/octet-stream" })).toBe(false);
  });

  it("costruisce il payload di submit calcolando righe e totali", () => {
    const form: InvoiceFormValues = {
      invoiceNumber: "2024-101",
      issueDate: "2026-05-15",
      currency: "EUR",
      documentType: "TD01",
      paymentMethod: "MP05",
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
          description: "Servizio A",
          quantity: 2,
          unitMeasure: "h",
          unitPrice: 50,
          vatRate: 22,
          nature: "",
        },
      ],
      attachments: [
        {
          fileName: "allegato.pdf",
          mimeType: "application/pdf",
          contentBase64: "cGRm",
          size: 1024,
        },
        {
          fileName: "foto.png",
          mimeType: "image/png",
          contentBase64: "cG5n",
          size: 2048,
        },
      ],
    };

    const payload = buildInvoiceSubmissionPayload(form, 1);

    expect(payload.mode).toBe(1);
    expect(payload.subtotal).toBe(100);
    expect(payload.vatTotal).toBe(22);
    expect(payload.total).toBe(122);
    expect(payload.paymentMethod).toBe("MP05");
    expect(payload.savePaymentProfile).toBe(false);
    expect(payload.lines[0]).toMatchObject({ numberLine: 1, description: "Servizio A", lineTotal: 100 });
    expect(payload.attachments).toHaveLength(2);
  });

  it("serializza i documenti correlati nel payload", () => {
    const form: InvoiceFormValues = {
      invoiceNumber: "2024-103",
      issueDate: "2026-05-15",
      currency: "EUR",
      documentType: "TD01",
      paymentMethod: "MP05",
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
          description: "Servizio C",
          quantity: 1,
          unitMeasure: "pz",
          unitPrice: 20,
          vatRate: 22,
          nature: "",
        },
      ],
      attachments: [],
      documents: [
        {
          file: {
            fileName: "ordine_acquisto.pdf",
            mimeType: "application/pdf",
            contentBase64: "cGRm",
            size: 1024,
          },
          relatedDocumentType: "DatiOrdineAcquisto",
          idDocumento: "ORD-2026-145",
          riferimentoNumeroLinea: ["1", "2"],
          data: "2026-05-15",
          numItem: "1",
          codiceCommessaConvenzione: "COMM-145",
          codiceCUP: "CUP12345678",
          codiceCIG: "CIG12345678",
          advancedOpen: true,
        },
      ],
    };

    const payload = buildInvoiceSubmissionPayload(form, 1);

    expect(payload.documents).toHaveLength(1);
    expect(payload.documents?.[0]).toMatchObject({
      relatedDocumentType: "DatiOrdineAcquisto",
      idDocumento: "ORD-2026-145",
      riferimentoNumeroLinea: [1, 2],
      data: "2026-05-15",
      numItem: "1",
      codiceCommessaConvenzione: "COMM-145",
      codiceCUP: "CUP12345678",
      codiceCIG: "CIG12345678",
    });
    expect(payload.documents?.[0].file).toMatchObject({ fileName: "ordine_acquisto.pdf" });
    expect(payload.attachments).toHaveLength(1);
  });

  it("imposta PEC e codice destinatario di default per il cliente privato", () => {
    const payload = buildInvoiceSubmissionPayload(
      {
        invoiceNumber: "2024-102",
        issueDate: "2026-05-15",
        currency: "EUR",
        documentType: "TD01",
        paymentMethod: "MP05",
        client: {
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
        },
        lines: [
          {
            description: "Servizio B",
            quantity: 1,
            unitMeasure: "pz",
            unitPrice: 10,
            vatRate: 22,
            nature: "",
          },
        ],
        attachments: [],
      },
      0
    );

    expect(payload.client.pec).toBe("0000000");
    expect(payload.client.recipientCode).toBe("0000000");
  });

  it("invia paymentDetails null per metodi senza campi aggiuntivi", () => {
    const payload = buildInvoiceSubmissionPayload(
      {
        invoiceNumber: "2024-104",
        issueDate: "2026-05-15",
        currency: "EUR",
        documentType: "TD01",
        paymentMethod: "MP01",
        client: {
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
        },
        lines: [
          {
            description: "Servizio B",
            quantity: 1,
            unitMeasure: "pz",
            unitPrice: 10,
            vatRate: 22,
            nature: "",
          },
        ],
        attachments: [],
      },
      0
    );

    expect(payload.paymentDetails).toBeNull();
  });

  it("imposta savePaymentProfile true quando richiesto", () => {
    const payload = buildInvoiceSubmissionPayload(
      {
        invoiceNumber: "2024-105",
        issueDate: "2026-05-15",
        currency: "EUR",
        documentType: "TD01",
        paymentMethod: "MP05",
        client: {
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
        },
        lines: [
          {
            description: "Servizio B",
            quantity: 1,
            unitMeasure: "pz",
            unitPrice: 10,
            vatRate: 22,
            nature: "",
          },
        ],
        attachments: [],
        paymentDetails: {
          beneficiary: "Mario Rossi",
          iban: "it60 x05428 11101 000000123456",
        },
        savePaymentProfile: true,
      },
      0
    );

    expect(payload.savePaymentProfile).toBe(true);
    expect(payload.paymentDetails?.iban).toBe("IT60X0542811101000000123456");
  });
});
