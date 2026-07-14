import {
  CLIENT_TYPE_VALUES as CLIENT_TYPE_VALUES_FROM_INVOICE,
  VAT_PRESET_OPTIONS as VAT_PRESET_OPTIONS_FROM_INVOICE,
  PAYMENT_METHOD_VALUES as PAYMENT_METHOD_VALUES_FROM_INVOICE,
  currencyOptions as currencyOptionsFromInvoice,
  documentTypeLabels as documentTypeLabelsFromInvoice,
  natureLabels as natureLabelsFromInvoice,
  paymentMethodLabels as paymentMethodLabelsFromInvoice,
} from "@/lib/invoice";

export const invoiceOptions = {
  clientTypeValues: CLIENT_TYPE_VALUES_FROM_INVOICE,
  currencyOptions: currencyOptionsFromInvoice,
  vatPresetOptions: VAT_PRESET_OPTIONS_FROM_INVOICE,
  documentTypeLabels: documentTypeLabelsFromInvoice,
  natureLabels: natureLabelsFromInvoice,
  paymentMethodValues: PAYMENT_METHOD_VALUES_FROM_INVOICE,
  paymentMethodLabels: paymentMethodLabelsFromInvoice,
} as const;

export const CLIENT_TYPE_VALUES = CLIENT_TYPE_VALUES_FROM_INVOICE;
export const currencyOptions = currencyOptionsFromInvoice;
export const VAT_PRESET_OPTIONS = VAT_PRESET_OPTIONS_FROM_INVOICE;
export const documentTypeLabels = documentTypeLabelsFromInvoice;
export const natureLabels = natureLabelsFromInvoice;
export const PAYMENT_METHOD_VALUES = PAYMENT_METHOD_VALUES_FROM_INVOICE;
export const paymentMethodLabels = paymentMethodLabelsFromInvoice;
