import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api", () => ({
  apiGet: vi.fn(),
  apiPost: vi.fn(),
  ENDPOINTS: {
    authLogin: "/auth/login",
    authRegister: "/auth/register",
    authMe: "/auth/me",
    invoices: "/invoices",
    documentsUpload: "/documents/upload",
    delegations: "/delegations",
    clients: "/invoices/clients",
    invoicesSend: "/invoices/send",
  },
}));

import { apiGet, apiPost } from "@/lib/api";
import { runInvoiceTestSuite } from "@/lib/invoice-test-suite";

const mockedApiGet = vi.mocked(apiGet);
const mockedApiPost = vi.mocked(apiPost);

describe("invoice test suite", () => {
  beforeEach(() => {
    mockedApiGet.mockReset();
    mockedApiPost.mockReset();
    mockedApiPost.mockResolvedValue({ ok: true });
    mockedApiGet.mockResolvedValue({ last_invoice_number: "2026-001" });
  });


  it("invia tutta la suite con invoice_number progressivi e univoci", async () => {
    mockedApiPost.mockResolvedValueOnce({ ok: true });
    mockedApiPost.mockRejectedValueOnce(new Error("boom"));
    for (let i = 0; i < 10; i += 1) {
      mockedApiPost.mockResolvedValueOnce({ ok: true });
    }

    const result = await runInvoiceTestSuite("token-123");

    expect(mockedApiGet).toHaveBeenCalledTimes(1);
    expect(mockedApiPost).toHaveBeenCalledTimes(12);
    expect(result.baseInvoiceNumber).toBe("2026-002");
    expect(result.executions).toHaveLength(12);
    expect(result.executions[1].success).toBe(false);
    expect(result.executions[1].error).toBe("boom");
    expect(result.executions[2].success).toBe(true);

    const invoiceNumbers = result.executions.map((execution) => execution.invoiceNumber);
    expect(new Set(invoiceNumbers).size).toBe(invoiceNumbers.length);
    expect(invoiceNumbers[0]).toBe("2026-002");
    expect(invoiceNumbers[1]).toBe("2026-003");
    expect(invoiceNumbers[invoiceNumbers.length - 1]).toBe("2026-013");

    for (const [index, call] of mockedApiPost.mock.calls.entries()) {
      expect(call[0]).toBe("/invoices");
      expect(call[2]).toBe("token-123");
      expect(call[1]).toMatchObject({ invoiceNumber: invoiceNumbers[index] });
    }
  });
});

