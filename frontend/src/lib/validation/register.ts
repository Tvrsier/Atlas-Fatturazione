import { AccountType } from "@/lib/types/auth";
import {
  EMAIL_PATTERN,
  CF_PATTERN,
  PIVA_PATTERN,
  CAP_PATTERN,
  PROVINCE_PATTERN,
  NAME_PATTERN,
  COMPANY_PATTERN,
  PHONE_PATTERN,
} from "./patterns";

export type RegisterFieldErrors = Record<string, string | undefined>;

export const isPersona = (accountType: AccountType): boolean =>
  accountType === "privato" ||
  accountType === "ditta_individuale" ||
  accountType === "libero_professionista";

export const isAzienda = (accountType: AccountType): boolean =>
  accountType === "azienda" || accountType === "pubblica_amministrazione";

export const validateRegisterField = (
  field: string,
  value: string,
  accountType: AccountType,
  password: string,
  t: (key: string) => string
): string | undefined => {
  switch (field) {
    case "email":
      if (!value) return t("common.required");
      if (!EMAIL_PATTERN.test(value)) return t("common.invalid_format");
      break;
    case "password":
      if (!value) return t("common.required");
      if (value.length < 8)
        return t("register.errors.passwordTooShort") || "Minimo 8 caratteri";
      break;
    case "confirmPassword":
      if (!value) return t("common.required");
      if (value !== password)
        return (
          t("register.errors.confirmPassword") ||
          "Le password non coincidono"
        );
      break;
    case "firstName":
    case "lastName":
      if (isPersona(accountType)) {
        if (!value) return t("common.required");
        if (!NAME_PATTERN.test(value)) return t("common.invalid_format");
      }
      break;
    case "codiceFiscale":
      if (isPersona(accountType)) {
        if (!value) return t("common.required");
        if (!CF_PATTERN.test(value)) return t("common.invalid_format");
      }
      break;
    case "partitaIva":
      if (accountType === "privato") {
        if (!value) return t("common.required");
        if (!PIVA_PATTERN.test(value))
          return (
            t("register.errors.partitaIvaFormat") ||
            "Deve essere di 11 cifre"
          );
      }
      break;
    case "companyName":
      if (isAzienda(accountType)) {
        if (!value) return t("common.required");
        if (!COMPANY_PATTERN.test(value)) return t("common.invalid_format");
      }
      break;
    case "residenceAddress":
      if (isAzienda(accountType)) {
        if (!value) return t("common.required");
        if (value.length < 3) return t("common.invalid_format");
      }
      break;
    case "residenceCountry":
      if (isAzienda(accountType) && !value) return t("common.required");
      break;
    case "pec":
      if (isAzienda(accountType)) {
        if (!value) return t("common.required");
        if (!EMAIL_PATTERN.test(value)) return t("common.invalid_format");
      }
      break;
    case "phone":
    case "mobile":
      if (value && !PHONE_PATTERN.test(value))
        return t("common.invalid_format");
      break;
    case "residenceProvince":
      if (isAzienda(accountType)) {
        if (!value) return t("common.required");
        if (!PROVINCE_PATTERN.test(value)) return t("common.invalid_format");
      }
      break;
    case "residenceComune":
      if (isAzienda(accountType) && !value) return t("common.required");
      break;
    case "residencePostal":
      if (isAzienda(accountType)) {
        if (!value) return t("common.required");
        if (!CAP_PATTERN.test(value)) return t("common.invalid_format");
      }
      break;
  }
  return undefined;
};
