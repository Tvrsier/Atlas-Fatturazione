import { afterEach, describe, expect, it, vi } from "vitest";
import { apiPost, buildUrl, downloadInvoiceDocument, ENDPOINTS, API_HOST, API_PORT, API_PROTOCOL } from "@/lib/api";

vi.mock("@/lib/env", async (original) => {
  const actual = await original<typeof import("@/lib/env")>();
  const config = { appEnv: "test", apiHost: "localhost", apiPort: "22000", apiProtocol: "http", useProxy: false };
  return {
    ...actual, APP_ENV: config.appEnv, API_HOST: config.apiHost,
    API_PORT: config.apiPort, API_PROTOCOL: config.apiProtocol,
    getApiBaseUrl: (path = "") => actual.resolveApiUrl(config, path),
  };
});

const okJsonResponse = (payload: unknown = { success: true }) =>
  Promise.resolve({
    ok: true,
    status: 200,
    statusText: "OK",
    text: async () => JSON.stringify(payload),
  } as Response);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("src/lib/api", () => {
  it("costruisce l'URL finale verso il backend corretto quando il proxy è disattivato", () => {
    expect(buildUrl(ENDPOINTS.authLogin)).toBe(`${API_PROTOCOL}://${API_HOST}:${API_PORT}${ENDPOINTS.authLogin}`);
  });

  it("invia gli oggetti JSON una sola volta e imposta Content-Type", async () => {
    const fetchMock = vi.fn(() => okJsonResponse());
    vi.stubGlobal("fetch", fetchMock);

    await apiPost(ENDPOINTS.authLogin, { email: "mario@example.com", password: "secret123" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const call = fetchMock.mock.calls[0] as unknown as [RequestInfo | URL, RequestInit?];
    const init = call[1];
    expect(init?.method).toBe("POST");
    expect(init?.body).toBe(JSON.stringify({ email: "mario@example.com", password: "secret123" }));
    expect(init?.headers).toMatchObject({ "Content-Type": "application/json" });
  });


  it("non doppio-serializza le stringhe JSON già pronte", async () => {
    const fetchMock = vi.fn(() => okJsonResponse());
    vi.stubGlobal("fetch", fetchMock);

    const rawJson = JSON.stringify({ email: "mario@example.com", password: "secret123" });
    await apiPost(ENDPOINTS.authRegister, rawJson);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const call = fetchMock.mock.calls[0] as unknown as [RequestInfo | URL, RequestInit?];
    const init = call[1];
    expect(init?.body).toBe(rawJson);
    expect(init?.headers).toMatchObject({ "Content-Type": "application/json" });
  });

  it("lascia invariato FormData senza forzare Content-Type JSON", async () => {
    const fetchMock = vi.fn(() => okJsonResponse());
    vi.stubGlobal("fetch", fetchMock);

    const formData = new FormData();
    formData.append("file", new Blob(["hello"], { type: "text/plain" }), "hello.txt");

    await apiPost(ENDPOINTS.documentsUpload, formData);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const call = fetchMock.mock.calls[0] as unknown as [RequestInfo | URL, RequestInit?];
    const init = call[1];
    expect(init?.body).toBe(formData);
    expect(init?.headers).not.toHaveProperty("Content-Type");
  });

  it("scarica PDF usando invoice_number codificato, token e Accept corretto", async () => {
    const response = new Response(new Blob(["pdf"]), { status: 200 });
    const fetchMock = vi.fn(async () => response);
    vi.stubGlobal("fetch", fetchMock);

    const result = await downloadInvoiceDocument({ number: "2026/026" }, "pdf", "test-token");

    expect(result).toBe(response);
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [RequestInfo | URL, RequestInit];
    expect(String(url)).toContain("/api/v1/invoices/2026%2F026/pdf");
    expect(init).toMatchObject({
      method: "GET",
      headers: {
        Accept: "application/pdf",
        Authorization: "Bearer test-token",
      },
    });
    expect(init).not.toHaveProperty("credentials");
  });

  it("usa l'endpoint XML e il relativo header Accept", async () => {
    const fetchMock = vi.fn(async () => new Response(new Blob(["xml"]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await downloadInvoiceDocument({ number: "FT-42" }, "xml", "test-token");

    const [url, init] = fetchMock.mock.calls[0] as unknown as [RequestInfo | URL, RequestInit];
    expect(String(url)).toContain("/api/v1/invoices/FT-42/xml");
    expect(init?.headers).toMatchObject({ Accept: "application/xml" });
  });

  it("preferisce l'endpoint per id quando disponibile", async () => {
    const fetchMock = vi.fn(async () => new Response(new Blob(["pdf"]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const id = "3f2b8c1e-9a4d-4c7e-8f10-2b3c4d5e6f70";

    await downloadInvoiceDocument({ id, number: "7" }, "pdf", "test-token");

    const [url] = fetchMock.mock.calls[0] as unknown as [RequestInfo | URL, RequestInit];
    expect(String(url)).toContain(`/api/v1/invoices/id/${id}/pdf`);
  });
});

