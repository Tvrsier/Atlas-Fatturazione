import { InvoiceClientForm } from "@/lib/invoice";
import {
  EMAIL_PATTERN,
  VAT_PATTERN,
  CF_PATTERN,
  CAP_PATTERN,
  PROVINCE_PATTERN,
  RECIPIENT_PATTERN,
  NAME_PATTERN,
  COMPANY_PATTERN,
  ADDRESS_PATTERN,
} from "./patterns";

export const validateClientField = (
  field: keyof InvoiceClientForm,
  value: string,
  client: InvoiceClientForm
): string | undefined => {
  const isBusinessClient =
    client.clientType === "company" ||
    client.clientType === "public_administration";
  const isPrivateClient = client.clientType === "private";

  switch (field) {
    case "firstName":
    case "lastName":
      if (isPrivateClient && !value.trim()) return "Required";
      if (isPrivateClient && !NAME_PATTERN.test(value.trim()))
        return "Invalid format";
      break;
    case "companyName":
      if (isBusinessClient && !value.trim()) return "Required";
      if (isBusinessClient && !COMPANY_PATTERN.test(value.trim()))
        return "Invalid format";
      break;
    case "vatNumber":
      if (isBusinessClient && !value.trim()) return "Required";
      if (isBusinessClient && !VAT_PATTERN.test(value.trim()))
        return "Invalid format";
      break;
    case "taxCode":
      if (isPrivateClient && !value.trim()) return "Required";
      if (value.trim() && !CF_PATTERN.test(value.trim()))
        return "Invalid format";
      break;
    case "address":
      if (!value.trim()) return "Required";
      if (!ADDRESS_PATTERN.test(value.trim())) return "Invalid format";
      break;
    case "city":
      if (!value.trim()) return "Required";
      break;
    case "postalCode":
      if (!value.trim()) return "Required";
      if (!CAP_PATTERN.test(value.trim())) return "Invalid format";
      break;
    case "province":
      if (!value.trim()) return "Required";
      if (!PROVINCE_PATTERN.test(value.trim())) return "Invalid format";
      break;
    case "country":
      if (!value.trim()) return "Required";
      break;
    case "pec":
      if (isBusinessClient && !value.trim()) return "Required";
      if (value.trim() && !EMAIL_PATTERN.test(value.trim()))
        return "Invalid format";
      break;
    case "recipientCode":
      if (isBusinessClient && !value.trim()) return "Required";
      if (value.trim() && !RECIPIENT_PATTERN.test(value.trim()))
        return "Invalid format";
      break;
  }
  return undefined;
};

export const normalizeClientSearch = (query: string): string => {
  return query.trim().toLowerCase();
};
