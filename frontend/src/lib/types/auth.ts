// Types for registration payloads and user
import type { PaymentDetails, PaymentMethodValue } from "@/lib/invoice";

export type AccountType =
  | "libero_professionista"
  | "privato"
  | "azienda"
  | "ditta_individuale"
  | "pubblica_amministrazione";

export interface Address {
  country: string;
  province?: string;
  comune?: string;
  addressLine?: string;
  postalCode?: string;
}

export interface LegalRepresentative {
  firstName: string;
  lastName: string;
  role?: string;
  email?: string;
  phone?: string;
}

export interface RegistrationBase {
  accountType: AccountType;
  email: string;
  password: string;
  confirmPassword: string;
  codiceFiscale: string;
  partitaIva?: string;
  vatNotApplicable?: boolean;
  firstName?: string;
  lastName?: string;
  phone?: string;
  mobile?: string;
  acceptTerms: boolean;
  acceptPrivacy: boolean;
  marketingConsent?: boolean;
}

export interface RegistrationPrivato extends RegistrationBase {
  accountType: "privato";
  nationality: string;
  birthDate: string; // YYYY-MM-DD
  birthProvince: string;
  birthComune: string;
}

export interface RegistrationDittaIndividuale extends RegistrationBase {
  accountType: "ditta_individuale";
  companyName?: string;
  nationality: string;
  birthDate: string;
  birthProvince: string;
  birthComune: string;
}

export interface RegistrationLibero extends RegistrationBase {
  accountType: "libero_professionista";
  companyName?: string;
  residence?: Address;
  professionCode?: string;
}

export interface RegistrationAzienda extends RegistrationBase {
  accountType: "azienda";
  companyName: string;
  residence: Address;
  legalRepresentative: LegalRepresentative;
}

export interface RegistrationPA extends RegistrationBase {
  accountType: "pubblica_amministrazione";
  enteName: string;
  codiceIPA?: string;
  residence: Address;
  contactPerson: LegalRepresentative;
}

export type RegistrationPayload =
  | RegistrationPrivato
  | RegistrationDittaIndividuale
  | RegistrationLibero
  | RegistrationAzienda
  | RegistrationPA;

export type UserPaymentProfile = PaymentDetails & {
  paymentMethod: PaymentMethodValue;
};

export interface AuthMeResponse {
  name: string | null;
  surname: string | null;
  email: string;
  companyName: string | null;
  partitaIva: string | null;
  codiceFiscale: string | null;
  phone: string | null;
  paymentProfiles: UserPaymentProfile[];
}
