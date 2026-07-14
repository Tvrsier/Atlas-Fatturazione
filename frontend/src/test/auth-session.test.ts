import { beforeEach, describe, expect, it } from "vitest";
import { clearAuthSession, readAuthToken, saveAuthToken } from "@/lib/auth-session";

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe("auth session storage", () => {
  it("keeps only the token in tab-scoped storage", () => {
    window.localStorage.setItem("auth_user", JSON.stringify({ iban: "legacy-sensitive-data" }));
    saveAuthToken("token");

    expect(readAuthToken()).toBe("token");
    expect(window.sessionStorage.getItem("auth_token")).toBe("token");
    expect(window.localStorage.length).toBe(0);
  });

  it("clears the current session and legacy keys", () => {
    window.sessionStorage.setItem("auth_token", "token");
    window.localStorage.setItem("auth_token", "legacy-token");
    window.localStorage.setItem("auth", "true");
    window.localStorage.setItem("auth_user", "{}");

    clearAuthSession();

    expect(readAuthToken()).toBeNull();
    expect(window.localStorage.length).toBe(0);
  });
});
