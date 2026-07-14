import { afterEach, describe, expect, it, vi } from "vitest";
import {
  extractDownloadFilename,
  sanitizeDownloadFilename,
  saveResponseAsFile,
} from "@/lib/invoice-documents";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("invoice document helpers", () => {
  it("estrae filename standard e UTF-8 da Content-Disposition", () => {
    expect(extractDownloadFilename('attachment; filename="fattura.pdf"', "fallback.pdf"))
      .toBe("fattura.pdf");
    expect(extractDownloadFilename("attachment; filename*=UTF-8''fattura%202026.pdf", "fallback.pdf"))
      .toBe("fattura 2026.pdf");
  });

  it("usa il fallback e sanitizza i numeri fattura", () => {
    expect(extractDownloadFilename(null, "2026_026.xml")).toBe("2026_026.xml");
    expect(sanitizeDownloadFilename("2026/026 bis")).toBe("2026_026_bis");
  });

  it("salva il Blob e revoca sempre l'object URL", async () => {
    const createObjectURL = vi.fn(() => "blob:test");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);

    await saveResponseAsFile(new Response(new Blob(["pdf"]), {
      status: 200,
      headers: { "Content-Disposition": 'attachment; filename="invoice.pdf"' },
    }), "fallback.pdf");

    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });

  it("propaga il messaggio JSON del backend", async () => {
    const response = new Response(JSON.stringify({ detail: { message: "Fattura non trovata" } }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });

    await expect(saveResponseAsFile(response, "fallback.pdf"))
      .rejects.toThrow("Fattura non trovata");
  });
});
