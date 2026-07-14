import { describe, expect, it } from "vitest";
import { resolveApiUrl, type ApiEnvironment } from "@/lib/env";

const direct: ApiEnvironment = {
  appEnv: "local",
  apiHost: "localhost",
  apiPort: "22000",
  apiProtocol: "http",
  useProxy: false,
};

describe("API environment routing", () => {
  it("uses direct cross-origin calls locally", () => {
    expect(resolveApiUrl(direct, "/auth/me")).toBe("http://localhost:22000/auth/me");
  });

  it("uses /api only for the explicitly proxied local-ngrok mode", () => {
    expect(resolveApiUrl({ ...direct, appEnv: "local-ngrok", useProxy: true }, "/auth/me"))
      .toBe("/api/auth/me");
  });

  it("does not activate the proxy in production", () => {
    expect(resolveApiUrl({ ...direct, appEnv: "prod", useProxy: true }, "/auth/me"))
      .toBe("http://localhost:22000/auth/me");
  });

  it("preserves the real /api/v1 document path behind the proxy namespace", () => {
    expect(resolveApiUrl({ ...direct, appEnv: "local-ngrok", useProxy: true }, "/api/v1/invoices/FT-1/pdf"))
      .toBe("/api/api/v1/invoices/FT-1/pdf");
  });
});
