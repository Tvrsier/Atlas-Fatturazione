import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Invoices from "@/pages/Invoices";

const mocks = vi.hoisted(() => ({
  get: vi.fn(), post: vi.fn(), toast: vi.fn(), translate: (key: string) => key,
}));

vi.mock("@/hooks/use-auth", () => ({ useAuth: () => ({ token: "test-token", isAuthenticated: true }) }));
vi.mock("@/i18n/LanguageContext", () => ({ useLanguage: () => ({ lang: "it", t: mocks.translate }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: mocks.toast }) }));
vi.mock("@/lib/api", async (original) => ({
  ...await original<typeof import("@/lib/api")>(), apiGet: mocks.get, apiPost: mocks.post,
}));

const id = "3f2b8c1e-9a4d-4c7e-8f10-2b3c4d5e6f70";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.get.mockResolvedValue({ data: [{ id, invoiceNumber: "7", status: "DRAFT", issueDate: "2026-12-01", totalAmount: "122.00" }] });
  mocks.post.mockResolvedValue({ id, status: "READY" });
});

describe("issue saved draft", () => {
  it("issues by id, reports processing and reloads the list", async () => {
    render(<MemoryRouter><Invoices /></MemoryRouter>);
    fireEvent.click(await screen.findByRole("button", { name: "inv.issue" }));
    await waitFor(() => expect(mocks.post).toHaveBeenCalledWith(`/invoices/${id}/issue`, {}, "test-token"));
    await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith({ title: "inv.issue_success" }));
    await waitFor(() => expect(mocks.get).toHaveBeenCalledTimes(2));
  });

  it("keeps the draft and reports an issuance failure", async () => {
    mocks.post.mockRejectedValue(new Error("Number conflict"));
    render(<MemoryRouter><Invoices /></MemoryRouter>);
    fireEvent.click(await screen.findByRole("button", { name: "inv.issue" }));
    await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith({
      title: "inv.issue_failed", description: "Number conflict", variant: "destructive",
    }));
    expect(mocks.get).toHaveBeenCalledTimes(1);
  });
});
