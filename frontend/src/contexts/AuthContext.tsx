import React, { createContext, useState, ReactNode, useCallback, useEffect } from "react";
import { apiPost, apiGet, ENDPOINTS } from "@/lib/api";
import { clearAuthSession, readAuthToken, saveAuthToken } from "@/lib/auth-session";
import {
  PAYMENT_METHOD_VALUES,
  normalizePaymentDetails,
  type PaymentMethodValue,
  type UserPaymentProfile,
} from "@/lib/invoice";

interface User {
  name?: string;
  surname?: string;
  email: string;
  companyName?: string;
  partitaIva?: string;
  codiceFiscale?: string;
  phone?: string;
  paymentProfiles: UserPaymentProfile[];
  [key: string]: unknown;
}

interface AuthContextType {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  establishSession: (token: string, user: User) => void;
  logout: () => void;
  user: User | null;
  token: string | null;
}

export const AuthContext = createContext<AuthContextType | null>(null);

const normalizeUser = (input: unknown, fallbackEmail?: string): User => {
  const data = (input ?? {}) as Record<string, unknown>;
  const name = typeof data.name === "string" ? data.name : undefined;
  const surname = typeof data.surname === "string" ? data.surname : undefined;
  const email = typeof data.email === "string" ? data.email : fallbackEmail || "";
  const companyName = typeof data.companyName === "string" ? data.companyName : undefined;
  const partitaIva = typeof data.partitaIva === "string" ? data.partitaIva : undefined;
  const codiceFiscale = typeof data.codiceFiscale === "string" ? data.codiceFiscale : undefined;
  const phone = typeof data.phone === "string" ? data.phone : undefined;
  const paymentProfilesRaw = data.paymentProfiles;
  const paymentProfiles: UserPaymentProfile[] = Array.isArray(paymentProfilesRaw)
    ? paymentProfilesRaw
        .map((profile) => {
          if (!profile || typeof profile !== "object") return null;
          const profileRecord = profile as Record<string, unknown>;
          const paymentMethod = profileRecord.paymentMethod;
          if (typeof paymentMethod !== "string") return null;
          if (!PAYMENT_METHOD_VALUES.includes(paymentMethod as PaymentMethodValue)) return null;
          return {
            paymentMethod: paymentMethod as PaymentMethodValue,
            ...normalizePaymentDetails(profileRecord),
          };
        })
        .filter((profile): profile is UserPaymentProfile => profile !== null)
    : [];

  return { name, surname, email, companyName, partitaIva, codiceFiscale, phone, ...data, paymentProfiles };
};

const authErrorStatus = (err: unknown): number | null => {
  if (typeof err === "object" && err !== null && "status" in err) {
    const status = (err as { status?: unknown }).status;
    if (typeof status === "number") return status;
  }
  // Fallback: parse from message (e.g. "401 Unauthorized")
  if (err instanceof Error) {
    const match = err.message.match(/\b(401|403)\b/);
    if (match) return Number(match[1]);
    const lower = err.message.toLowerCase();
    if (lower.includes("unauthorized") || lower.includes("invalid") || lower.includes("expired")) return 401;
    if (lower.includes("forbidden")) return 403;
  }
  return null;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(() => readAuthToken());

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      if (typeof window !== "undefined") {
        return !!readAuthToken();
      }
    } catch {
      // ignore
    }
    return false;
  });

  const [user, setUser] = useState<User | null>(null);

  const establishSession = useCallback((nextToken: string, nextUser: User) => {
    setToken(nextToken);
    setIsAuthenticated(true);
    setUser(nextUser);
    saveAuthToken(nextToken);
  }, []);

  // On mount, if we have a token, refresh session from /auth/me
  useEffect(() => {
    let mounted = true;

    const fetchMe = async () => {
      if (!token) {
        setIsAuthenticated(false);
        return;
      }

      try {
        const me = await apiGet<unknown>(ENDPOINTS.authMe, undefined, token);
        const normalized = normalizeUser(me);
        if (mounted) {
          establishSession(token, normalized);
        }
      } catch (err) {
        const status = authErrorStatus(err);
        if (status === 401 || status === 403) {
          clearAuthSession();
          if (mounted) {
            setToken(null);
            setIsAuthenticated(false);
            setUser(null);
          }
          window.location.replace("/");
          return;
        }

        // A transient server failure does not destroy an otherwise unexpired tab session.
        if (mounted) {
          setIsAuthenticated(true);
        }
      }
    };

    fetchMe();
    return () => {
      mounted = false;
    };
  }, [token, establishSession]);

  const login = useCallback(async (email: string, password: string) => {
    const payload = { email, password };
    try {
      const res = await apiPost<unknown>(ENDPOINTS.authLogin, payload);
      const data = (res ?? {}) as Record<string, unknown>;
      const receivedToken =
        (typeof data.access_token === "string" && data.access_token) ||
        (typeof data.token === "string" && data.token) ||
        (typeof data.accessToken === "string" && data.accessToken) ||
        (typeof data.auth_token === "string" && data.auth_token) ||
        null;

      const normalized = normalizeUser(data.user || data.profile || data, email);
      if (receivedToken) {
        establishSession(receivedToken, normalized);
        return;
      }

      // If backend returns user but not token, keep user in state and let /auth/me or next step define session
      setUser(normalized);
      setIsAuthenticated(true);
      if (token) saveAuthToken(token);
    } catch (err) {
      clearAuthSession();
      setIsAuthenticated(false);
      setToken(null);
      setUser(null);
      throw err;
    }
  }, [token, establishSession]);

  const logout = useCallback(() => {
    clearAuthSession();
    setToken(null);
    setIsAuthenticated(false);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, establishSession, logout, user, token }}>
      {children}
    </AuthContext.Provider>
  );
};
