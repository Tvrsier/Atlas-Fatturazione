import {type ChangeEvent, useCallback, useEffect, useMemo, useRef, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {useAuth} from "@/hooks/use-auth";
import {useLanguage} from "@/i18n/LanguageContext";
import PageHeader from "@/components/PageHeader";
import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {Collapsible, CollapsibleContent, CollapsibleTrigger} from "@/components/ui/collapsible";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Textarea} from "@/components/ui/textarea";
import {AlertCircle, ChevronDown, FileUp, Plus, Trash2, X} from "lucide-react";
import {useToast} from "@/hooks/use-toast";
import {apiGet, apiPost, ENDPOINTS} from "@/lib/api";
import {normalizeClientSuggestions, type StoredClientSuggestion,} from "@/lib/client-autocomplete";
import {
    ALLOWED_ATTACHMENT_ACCEPT,
    buildInvoiceSubmissionPayload,
    CLIENT_TYPE_VALUES,
    RELATED_DOCUMENT_TYPE_VALUES,
    type ClientTypeValue,
    currencyOptions,
    documentTypeLabels,
    fileToBase64,
    type InvoiceDocumentForm,
    type InvoiceAttachmentPayload,
    type InvoiceClientForm,
    type InvoiceLineErrorMap,
    type InvoiceLineForm,
    type PaymentDetailsField,
    isAllowedAttachmentFile,
    getPaymentDetailsFieldsForMethod,
    getRequiredPaymentDetailsFieldsForMethod,
    normalizePaymentDetails,
    relatedDocumentTypeLabels,
    NATURA_VALUES,
    type NaturaValue,
    natureLabels,
    resolveNextInvoiceNumber,
    PAYMENT_METHOD_VALUES,
    type PaymentMethodValue,
    paymentMethodLabels,
    type UserPaymentProfile,
    TIPO_DOCUMENTO_VALUES,
    type TipoDocumentoValue,
    VAT_PRESET_OPTIONS,
    type RelatedDocumentTypeValue,
} from "@/lib/invoice";
import {validateClientField} from "@/lib/validation/invoice";
import {
    ADDRESS_PATTERN,
    CAP_PATTERN,
    CF_PATTERN,
    COMPANY_PATTERN,
    EMAIL_PATTERN,
    NAME_PATTERN,
    PROVINCE_PATTERN,
    RECIPIENT_PATTERN,
    VAT_PATTERN,
} from "@/lib/validation/patterns";
import {cn} from "@/lib/utils";

const getTodayIsoDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const defaultLine = (): InvoiceLineForm => ({
    description: "",
    quantity: 1,
    unitMeasure: "",
    unitPrice: 0,
    vatRate: 22,
    nature: "",
});

const createEmptyDocument = (file: InvoiceAttachmentPayload | null = null): InvoiceDocumentForm => ({
    file,
    relatedDocumentType: "",
    idDocumento: "",
    riferimentoNumeroLinea: [],
    data: "",
    numItem: "",
    codiceCommessaConvenzione: "",
    codiceCUP: "",
    codiceCIG: "",
    advancedOpen: false,
});

type PaymentDetailsForm = Record<PaymentDetailsField, string>;

const createEmptyPaymentDetails = (): PaymentDetailsForm => ({
    beneficiary: "",
    financialInstitution: "",
    iban: "",
    abi: "",
    cab: "",
    bic: "",
    paymentCode: "",
    postalOfficeCode: "",
});

const toPaymentDetailsForm = (values: Partial<Record<PaymentDetailsField, unknown>> | null | undefined): PaymentDetailsForm => ({
    beneficiary: typeof values?.beneficiary === "string" ? values.beneficiary : "",
    financialInstitution: typeof values?.financialInstitution === "string" ? values.financialInstitution : "",
    iban: typeof values?.iban === "string" ? values.iban : "",
    abi: typeof values?.abi === "string" ? values.abi : "",
    cab: typeof values?.cab === "string" ? values.cab : "",
    bic: typeof values?.bic === "string" ? values.bic : "",
    paymentCode: typeof values?.paymentCode === "string" ? values.paymentCode : "",
    postalOfficeCode: typeof values?.postalOfficeCode === "string" ? values.postalOfficeCode : "",
});

const hasPaymentDetailsChanges = (
    fields: readonly PaymentDetailsField[],
    current: ReturnType<typeof normalizePaymentDetails>,
    baseline: ReturnType<typeof normalizePaymentDetails>
) => fields.some((field) => (current[field] ?? null) !== (baseline[field] ?? null));

interface InvoiceDocumentErrorMap {
    relatedDocumentType?: string;
    idDocumento?: string;
    riferimentoNumeroLinea?: string[];
    data?: string;
    numItem?: string;
    codiceCommessaConvenzione?: string;
    codiceCUP?: string;
    codiceCIG?: string;
}

interface InvoiceValidationErrors {
    clientType?: string;
    clientFirstName?: string;
    clientLastName?: string;
    clientCompanyName?: string;
    invoiceNumber?: string;
    issueDate?: string;
    currency?: string;
    documentType?: string;
    paymentMethod?: string;
    clientVat?: string;
    clientTaxCode?: string;
    clientAddress?: string;
    clientCity?: string;
    clientPostalCode?: string;
    clientProvince?: string;
    clientCountry?: string;
    clientPec?: string;
    clientRecipientCode?: string;
    documents?: InvoiceDocumentErrorMap[];
    lines?: InvoiceLineErrorMap[];
    paymentDetails?: Partial<Record<PaymentDetailsField, string>>;
    general?: string;
}

const createDefaultClient = (): InvoiceClientForm => ({
    clientType: "private",
    firstName: "",
    lastName: "",
    companyName: "",
    vatNumber: "",
    taxCode: "",
    address: "",
    city: "",
    postalCode: "",
    province: "",
    country: "IT",
    pec: "",
    recipientCode: "",
});

const InvoiceEditor = () => {
    const {id: invoiceId} = useParams();
    const isNewInvoice = !invoiceId || invoiceId === "new";
    const {token, user} = useAuth();
    const {t, lang} = useLanguage();
    const navigate = useNavigate();
    const {toast} = useToast();
    const documentInputRef = useRef<HTMLInputElement | null>(null);
    const documentTargetIndexRef = useRef<number | null>(null);
    const invoiceNumberTouchedRef = useRef(false);
    const clientSearchInputRef = useRef<HTMLInputElement | null>(null);
    const clientMenuRef = useRef<HTMLDivElement | null>(null);
    const clientCatalogLoadedForTokenRef = useRef<string | null>(null);

    const [invoiceNumber, setInvoiceNumber] = useState(isNewInvoice ? "" : invoiceId ?? "");
    const [issueDate, setIssueDate] = useState(getTodayIsoDate());
    const [currency, setCurrency] = useState<(typeof currencyOptions)[number]>("EUR");
    const [documentType, setDocumentType] = useState<TipoDocumentoValue>("TD01");
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethodValue | "">("");
    const [paymentDetails, setPaymentDetails] = useState<PaymentDetailsForm>(createEmptyPaymentDetails());
    const [client, setClient] = useState<InvoiceClientForm>(createDefaultClient());
    const [lines, setLines] = useState<InvoiceLineForm[]>([defaultLine()]);
    const [documents, setDocuments] = useState<InvoiceDocumentForm[]>([]);
    const [splitPayment, setSplitPayment] = useState(false);
    const [attachmentLoading, setAttachmentLoading] = useState(false);
    const [attachmentError, setAttachmentError] = useState<string | null>(null);

    const [clientQuery, setClientQuery] = useState("");
    const [clientAutocompleteOpen, setClientAutocompleteOpen] = useState(false);
    const [activeClientField, setActiveClientField] = useState<"firstName" | "lastName" | "companyName" | "vatNumber" | "taxCode" | null>(null);
    const [clientTouched, setClientTouched] = useState<Record<string, boolean>>({});
    const [validationErrors, setValidationErrors] = useState<InvoiceValidationErrors>({});
    const [savePaymentProfile, setSavePaymentProfile] = useState(false);
    const [overwriteProfileDialogOpen, setOverwriteProfileDialogOpen] = useState(false);
    const [pendingSubmitMode, setPendingSubmitMode] = useState<0 | 1 | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submittingMode, setSubmittingMode] = useState<0 | 1 | null>(null);

    // Client fetching state
    const [clients, setClients] = useState<StoredClientSuggestion[]>([]);
    const [clientsLoading, setClientsLoading] = useState(false);
    const [clientsError, setClientsError] = useState<string | null>(null);

    const locale = lang === "en" ? "en-GB" : "it-IT";
    const moneyFormatter = useMemo(() => new Intl.NumberFormat(locale, {
        style: "currency",
        currency
    }), [currency, locale]);

    useEffect(() => {
        if (!isNewInvoice || !token) return;

        let active = true;
        const loadLastInvoiceNumber = async () => {
            try {
                const nextInvoiceNumber = await resolveNextInvoiceNumber(token);
                if (!active || !nextInvoiceNumber || invoiceNumberTouchedRef.current) return;

                setInvoiceNumber(nextInvoiceNumber);
            } catch {
                // Silently fall back to the placeholder if the meta fetch fails.
            }
        };

        void loadLastInvoiceNumber();

        return () => {
            active = false;
        };
    }, [isNewInvoice, token]);

    const subtotal = useMemo(() => lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0), [lines]);
    const vatTotal = useMemo(
        () => lines.reduce((sum, line) => sum + (line.quantity * line.unitPrice * line.vatRate) / 100, 0),
        [lines]
    );
    const total = subtotal + vatTotal;

    const documentTypeOptions = TIPO_DOCUMENTO_VALUES.map((value) => ({
        value,
        label: documentTypeLabels[lang][value],
    }));
    const relatedDocumentTypeOptions = RELATED_DOCUMENT_TYPE_VALUES.map((value) => ({
        value,
        label: relatedDocumentTypeLabels[lang][value],
    }));
    const natureOptions = NATURA_VALUES.map((value) => ({
        value,
        label: natureLabels[lang][value],
    }));
    const paymentMethodOptions = PAYMENT_METHOD_VALUES.map((value) => ({
        value,
        label: paymentMethodLabels[lang][value],
    }));
    const userPaymentProfiles = useMemo<UserPaymentProfile[]>(
        () => (Array.isArray(user?.paymentProfiles) ? user.paymentProfiles as UserPaymentProfile[] : []),
        [user?.paymentProfiles]
    );
    const visiblePaymentDetailFields = getPaymentDetailsFieldsForMethod(paymentMethod);
    const requiredPaymentDetailFields = getRequiredPaymentDetailsFieldsForMethod(paymentMethod);
    const selectedPaymentProfile = paymentMethod
        ? userPaymentProfiles.find((item) => item.paymentMethod === paymentMethod) ?? null
        : null;
    const hasAnyPaymentProfile = userPaymentProfiles.length > 0;
    const showSavePaymentProfileCheckbox = visiblePaymentDetailFields.length > 0;
    const normalizedCurrentPaymentDetails = normalizePaymentDetails(paymentDetails);
    const normalizedSelectedProfileDetails = normalizePaymentDetails(selectedPaymentProfile);
    const hasSelectedProfilePaymentDetailsChanges =
        selectedPaymentProfile !== null &&
        hasPaymentDetailsChanges(
            visiblePaymentDetailFields,
            normalizedCurrentPaymentDetails,
            normalizedSelectedProfileDetails
        );
    const paymentDetailsFieldLabels: Record<PaymentDetailsField, string> = {
        beneficiary: t("payment.beneficiary"),
        financialInstitution: t("payment.financial_institution"),
        iban: "IBAN",
        abi: "ABI",
        cab: "CAB",
        bic: "BIC",
        paymentCode: paymentMethod === "MP23" ? t("payment.iuv_or_notice_code") : t("payment.payment_code"),
        postalOfficeCode: t("payment.postal_office_code"),
    };
    const invoiceLineOptions = useMemo(
        () =>
            lines.map((line, index) => ({
                value: String(index + 1),
                label: `${index + 1} — ${line.description.trim() || t("edit.description")}`,
            })),
        [lines, t]
    );
    const clientTypeOptions = CLIENT_TYPE_VALUES.map((value) => ({
        value,
        label:
            value === "private"
                ? t("edit.client_private")
                : value === "company"
                    ? t("edit.client_company")
                    : t("edit.client_pa"),
    }));

    const isPrivateClient = client.clientType === "private";
    const isBusinessClient = client.clientType === "company" || client.clientType === "public_administration";

    useEffect(() => {
        if (!paymentMethod) {
            setPaymentDetails(createEmptyPaymentDetails());
            setSavePaymentProfile(false);
            return;
        }

        const fields = getPaymentDetailsFieldsForMethod(paymentMethod);
        if (fields.length === 0) {
            setPaymentDetails(createEmptyPaymentDetails());
            setSavePaymentProfile(false);
            return;
        }

        const profile = userPaymentProfiles.find((item) => item.paymentMethod === paymentMethod);
        if (profile) {
            setPaymentDetails(toPaymentDetailsForm(profile));
            setSavePaymentProfile(false);
        } else {
            setPaymentDetails(createEmptyPaymentDetails());
            setSavePaymentProfile(!hasAnyPaymentProfile);
        }

    }, [paymentMethod, userPaymentProfiles, hasAnyPaymentProfile]);

    const renderFormActions = (className = "flex flex-wrap gap-2 justify-end") => (
        <div className={className}>
            <Button variant="outline" onClick={() => navigate("/invoices")} disabled={isSubmitting}>
                {t("common.cancel")}
            </Button>
            <Button variant="outline" onClick={() => void handleSubmit(1)} disabled={isSubmitting || attachmentLoading}>
                {isSubmitting && submittingMode === 1 ? t("common.loading") : t("edit.save_draft")}
            </Button>
            <Button onClick={() => void handleSubmit(0)} disabled={isSubmitting || attachmentLoading}>
                {isSubmitting && submittingMode === 0 ? t("common.loading") : t("edit.send")}
            </Button>
        </div>
    );

    const addLine = useCallback(() => setLines((current) => [...current, defaultLine()]), []);
    const removeLine = useCallback((index: number) => {
        setLines((current) => (current.length > 1 ? current.filter((_, itemIndex) => itemIndex !== index) : current));
    }, []);

    const updateLine = useCallback((index: number, field: keyof InvoiceLineForm, value: string | number) => {
        setLines((current) => {
            const next = [...current];
            next[index] = {...next[index], [field]: value};
            return next;
        });
    }, []);

    const resetAttachmentInput = useCallback(() => {
        documentTargetIndexRef.current = null;
        if (documentInputRef.current) documentInputRef.current.value = "";
    }, []);

    const addEmptyDocument = useCallback(() => {
        setDocuments((current) => [...current, createEmptyDocument()]);
    }, []);

    const addDocumentLineReference = useCallback((documentIndex: number) => {
        setDocuments((current) => {
            const next = [...current];
            const target = next[documentIndex];
            if (!target) return current;
            next[documentIndex] = {...target, riferimentoNumeroLinea: [...target.riferimentoNumeroLinea, ""]};
            return next;
        });
    }, []);

    const updateDocumentLineReference = useCallback((documentIndex: number, referenceIndex: number, value: string) => {
        setDocuments((current) => {
            const next = [...current];
            const target = next[documentIndex];
            if (!target) return current;
            const references = [...target.riferimentoNumeroLinea];
            references[referenceIndex] = value;
            next[documentIndex] = {...target, riferimentoNumeroLinea: references};
            return next;
        });
    }, []);

    const removeDocumentLineReference = useCallback((documentIndex: number, referenceIndex: number) => {
        setDocuments((current) => {
            const next = [...current];
            const target = next[documentIndex];
            if (!target) return current;
            next[documentIndex] = {
                ...target,
                riferimentoNumeroLinea: target.riferimentoNumeroLinea.filter((_, idx) => idx !== referenceIndex),
            };
            return next;
        });
    }, []);

    const openDocumentFilePicker = useCallback((targetIndex: number | null = null) => {
        documentTargetIndexRef.current = targetIndex;
        documentInputRef.current?.click();
    }, []);

    const removeDocument = useCallback((index: number) => {
        setDocuments((current) => current.filter((_, itemIndex) => itemIndex !== index));
    }, []);


    const updateDocumentField = useCallback(
        (index: number, field: keyof InvoiceDocumentForm, value: InvoiceDocumentForm[keyof InvoiceDocumentForm]) => {
            setDocuments((current) => {
                const next = [...current];
                next[index] = {...next[index], [field]: value};
                return next;
            });
        },
        []
    );

    const removeDocumentFile = useCallback((index: number) => {
        setDocuments((current) => {
            const next = [...current];
            if (!next[index]) return current;
            next[index] = {...next[index], file: null};
            return next;
        });
    }, []);

    const handleDocumentFileSelect = async (event: ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = Array.from(event.target.files ?? []);
        if (!selectedFiles.length) return;

        if (selectedFiles.some((file) => !isAllowedAttachmentFile(file))) {
            setAttachmentError(t("common.file_not_allowed"));
            resetAttachmentInput();
            return;
        }

        setAttachmentLoading(true);
        setAttachmentError(null);

        try {
            const payloads = await Promise.all(selectedFiles.map((file) => fileToBase64(file)));
            setDocuments((current) => {
                const targetIndex = documentTargetIndexRef.current;
                documentTargetIndexRef.current = null;

                if (targetIndex !== null && current[targetIndex]) {
                    const next = [...current];
                    const [firstPayload, ...restPayloads] = payloads;
                    next[targetIndex] = {...next[targetIndex], file: firstPayload ?? next[targetIndex].file};
                    if (restPayloads.length > 0) {
                        next.push(...restPayloads.map((payload) => createEmptyDocument(payload)));
                    }
                    return next;
                }

                return [...current, ...payloads.map((payload) => createEmptyDocument(payload))];
            });
        } catch (error) {
            setAttachmentError(error instanceof Error ? error.message : t("common.invalid_format"));
        } finally {
            setAttachmentLoading(false);
            resetAttachmentInput();
        }
    };

    const applyClientSuggestion = useCallback((suggestion: StoredClientSuggestion) => {
        const nextClient: InvoiceClientForm = {
            clientType: suggestion.clientType,
            firstName: suggestion.firstName,
            lastName: suggestion.lastName,
            companyName: suggestion.companyName,
            vatNumber: suggestion.vatNumber,
            taxCode: suggestion.taxCode,
            address: suggestion.address,
            city: suggestion.city,
            postalCode: suggestion.postalCode,
            province: suggestion.province,
            country: suggestion.country || "IT",
            pec: suggestion.pec,
            recipientCode: suggestion.recipientCode,
        };

        setClient(nextClient);

        setClientTouched({
            clientType: true,
            firstName: true,
            lastName: true,
            companyName: true,
            vatNumber: true,
            taxCode: true,
            address: true,
            city: true,
            postalCode: true,
            province: true,
            country: true,
            pec: true,
            recipientCode: true,
        });

        setValidationErrors((current) => ({
            ...current,
            clientType: undefined,
            clientFirstName: undefined,
            clientLastName: undefined,
            clientCompanyName: undefined,
            clientVat: undefined,
            clientTaxCode: undefined,
            clientAddress: undefined,
            clientCity: undefined,
            clientPostalCode: undefined,
            clientProvince: undefined,
            clientCountry: undefined,
            clientPec: undefined,
            clientRecipientCode: undefined,
        }));

        setClientAutocompleteOpen(false);
        setClientQuery("");
        setActiveClientField(null);
    }, []);

    const availableClientSuggestions = useMemo(() => {
        const term = clientQuery.trim().toLowerCase();
        const pool = [...clients];
        if (!term) return pool.slice(0, 8);

        return pool.filter((clientItem) => {
            const haystack = [
                clientItem.label,
                clientItem.firstName,
                clientItem.lastName,
                clientItem.companyName,
                clientItem.vatNumber,
                clientItem.taxCode,
                clientItem.pec,
                clientItem.recipientCode,
            ]
                .join(" ")
                .toLowerCase();

            return haystack.includes(term);
        }).slice(0, 8);
    }, [clientQuery, clients]);

    useEffect(() => {
        if (!isNewInvoice || !token) {
            setClients([]);
            setClientsError(null);
            setClientsLoading(false);
            clientCatalogLoadedForTokenRef.current = null;
            return;
        }

        if (clientCatalogLoadedForTokenRef.current === token) return;

        let active = true;
        clientCatalogLoadedForTokenRef.current = token;
        setClientsLoading(true);
        setClientsError(null);

        const loadClients = async () => {
            try {
                const response = await apiGet<unknown>(ENDPOINTS.clients, undefined, token);
                if (!active) return;
                setClients(normalizeClientSuggestions(response));
            } catch (error) {
                if (!active) return;
                setClients([]);
                setClientsError(error instanceof Error ? error.message : t("common.no_data"));
            } finally {
                if (active) setClientsLoading(false);
            }
        };

        void loadClients();

        return () => {
            active = false;
        };
    }, [isNewInvoice, t, token]);

    const clientFieldMap = useMemo<Record<keyof InvoiceClientForm, keyof InvoiceValidationErrors>>(() => ({
        clientType: "clientType",
        firstName: "clientFirstName",
        lastName: "clientLastName",
        companyName: "clientCompanyName",
        vatNumber: "clientVat",
        taxCode: "clientTaxCode",
        address: "clientAddress",
        city: "clientCity",
        postalCode: "clientPostalCode",
        province: "clientProvince",
        country: "clientCountry",
        pec: "clientPec",
        recipientCode: "clientRecipientCode",
    }), []);

    const updateClientField = useCallback((field: keyof InvoiceClientForm, value: string) => {
        setClient((current) => ({...current, [field]: value}));
        setClientTouched((prevTouched) => {
            if (prevTouched[field]) {
                setValidationErrors((current) => ({...current, [clientFieldMap[field]]: undefined}));
            }
            return prevTouched;
        });
    }, [clientFieldMap]);

    const markClientTouched = useCallback((field: keyof InvoiceClientForm, value: string) => {
        setClientTouched((current) => ({...current, [field]: true}));
        setValidationErrors((current) => ({
            ...current,
            [clientFieldMap[field]]: validateClientField(field, value, client)
        }));
    }, [clientFieldMap, client]);

    const clientFieldError = useCallback(
        (field: keyof InvoiceClientForm) => {
            const error = validationErrors[clientFieldMap[field]];
            return typeof error === "string" ? error : undefined;
        },
        [validationErrors, clientFieldMap]
    );

    const clientFieldInvalid = (field: keyof InvoiceClientForm) => clientTouched[field] && Boolean(clientFieldError(field));

    const updatePaymentDetailField = useCallback((field: PaymentDetailsField, value: string) => {
        setPaymentDetails((current) => ({...current, [field]: value}));
        setValidationErrors((current) => {
            if (!current.paymentDetails) return current;
            return {
                ...current,
                paymentDetails: {
                    ...current.paymentDetails,
                    [field]: undefined,
                },
            };
        });
    }, []);

    const resetPaymentDetailsFromProfile = useCallback(() => {
        if (!selectedPaymentProfile) return;
        setPaymentDetails(toPaymentDetailsForm(selectedPaymentProfile));
        setValidationErrors((current) => ({...current, paymentDetails: undefined}));
    }, [selectedPaymentProfile]);


    const openClientAutocomplete = useCallback(
        (field: "firstName" | "lastName" | "companyName" | "vatNumber" | "taxCode") => {
            setActiveClientField(field);
            setClientQuery(client[field] ?? "");
            setClientAutocompleteOpen(true);
        },
        [client]
    );

    const renderClientSuggestions = () => (
        <div ref={clientMenuRef}
             className="absolute z-20 mt-1 w-full rounded-md border border-border bg-popover shadow-lg">
            <div className="border-b border-border px-3 py-2 text-xs text-muted-foreground">
                <span>{clientsLoading ? "Caricamento clienti..." : "Filtra per nome, ragione sociale, CF o P.IVA"}</span>
            </div>
            {clientsError && <div className="px-3 py-2 text-xs text-muted-foreground">{clientsError}</div>}
            {!clientsLoading && availableClientSuggestions.length === 0 ? (
                <div className="px-3 py-2 text-xs text-muted-foreground">{t("common.no_data")}</div>
            ) : null}
            {availableClientSuggestions.map((suggestion) => (
                <button
                    key={suggestion.id}
                    type="button"
                    className="flex w-full items-start justify-between gap-4 px-3 py-2 text-left text-sm hover:bg-accent"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        applyClientSuggestion(suggestion);
                    }}
                >
                    <div className="min-w-0">
                        <div className="font-medium truncate">{suggestion.label}</div>
                        <div className="text-xs text-muted-foreground truncate">
                            {[suggestion.address, suggestion.city, suggestion.postalCode, suggestion.province].filter(Boolean).join(" • ")}
                        </div>
                    </div>
                    <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"/>
                </button>
            ))}
        </div>
    );

    const validateForm = () => {
        const errors: InvoiceValidationErrors = {};
        const lineErrors: InvoiceLineErrorMap[] = [];
        const documentErrors: InvoiceDocumentErrorMap[] = [];

        if (!invoiceNumber.trim()) {
            errors.invoiceNumber = t("common.required");
        } else if (invoiceNumber.trim().length > 20) {
            errors.invoiceNumber = t("common.invalid_format");
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(issueDate) || Number.isNaN(new Date(issueDate).getTime())) {
            errors.issueDate = t("common.invalid_format");
        }

        if (!currency.trim()) {
            errors.currency = t("common.required");
        }

        if (!TIPO_DOCUMENTO_VALUES.includes(documentType)) {
            errors.documentType = t("common.required");
        }

        if (!paymentMethod || !PAYMENT_METHOD_VALUES.includes(paymentMethod as PaymentMethodValue)) {
            errors.paymentMethod = t("common.required");
        } else {
            const requiredFields = getRequiredPaymentDetailsFieldsForMethod(paymentMethod);
            if (requiredFields.length > 0) {
                const normalizedDetails = normalizePaymentDetails(paymentDetails);
                const paymentDetailsErrors: Partial<Record<PaymentDetailsField, string>> = {};
                requiredFields.forEach((field) => {
                    if (!normalizedDetails[field]) paymentDetailsErrors[field] = t("common.required");
                });
                if (Object.keys(paymentDetailsErrors).length > 0) {
                    errors.paymentDetails = paymentDetailsErrors;
                }
            }
        }

        if (!CLIENT_TYPE_VALUES.includes(client.clientType)) {
            errors.clientType = t("common.required");
        }

        if (isPrivateClient) {
            if (!client.firstName.trim()) errors.clientFirstName = t("common.required");
            else if (!NAME_PATTERN.test(client.firstName.trim())) errors.clientFirstName = t("common.invalid_format");
            if (!client.lastName.trim()) errors.clientLastName = t("common.required");
            else if (!NAME_PATTERN.test(client.lastName.trim())) errors.clientLastName = t("common.invalid_format");
            if (!client.taxCode.trim()) errors.clientTaxCode = t("common.required");
            else if (!CF_PATTERN.test(client.taxCode.trim())) errors.clientTaxCode = t("common.invalid_format");
        }

        if (isBusinessClient) {
            if (!client.companyName.trim()) errors.clientCompanyName = t("common.required");
            else if (!COMPANY_PATTERN.test(client.companyName.trim())) errors.clientCompanyName = t("common.invalid_format");
            if (!client.vatNumber.trim()) errors.clientVat = t("common.required");
            else if (!VAT_PATTERN.test(client.vatNumber.trim())) errors.clientVat = t("common.invalid_format");
            if (!client.pec.trim()) errors.clientPec = t("common.required");
            else if (!EMAIL_PATTERN.test(client.pec.trim())) errors.clientPec = t("common.invalid_format");
            if (!client.recipientCode.trim()) errors.clientRecipientCode = t("common.required");
            else if (!RECIPIENT_PATTERN.test(client.recipientCode.trim())) errors.clientRecipientCode = t("common.invalid_format");
        }

        if (!client.address.trim()) errors.clientAddress = t("common.required");
        else if (!ADDRESS_PATTERN.test(client.address.trim())) errors.clientAddress = t("common.invalid_format");
        if (!client.city.trim()) errors.clientCity = t("common.required");
        if (!client.postalCode.trim()) errors.clientPostalCode = t("common.required");
        else if (!CAP_PATTERN.test(client.postalCode.trim())) errors.clientPostalCode = t("common.invalid_format");
        if (!client.province.trim()) errors.clientProvince = t("common.required");
        else if (!PROVINCE_PATTERN.test(client.province.trim())) errors.clientProvince = t("common.invalid_format");
        if (!client.country.trim()) errors.clientCountry = t("common.required");

        if (lines.length === 0) {
            errors.general = t("common.at_least_one_line");
        }

        lines.forEach((line, index) => {
            const currentErrors: InvoiceLineErrorMap = {};

            if (!line.description.trim()) {
                currentErrors.description = t("common.required");
            }

            if (!Number.isFinite(line.quantity) || line.quantity <= 0) {
                currentErrors.quantity = t("common.must_be_positive");
            }

            if (line.unitMeasure && line.unitMeasure.length > 10) {
                currentErrors.unitMeasure = t("common.invalid_format");
            }

            if (!Number.isFinite(line.unitPrice) || line.unitPrice < 0) {
                currentErrors.unitPrice = t("common.must_be_non_negative");
            }

            if (!Number.isFinite(line.vatRate) || line.vatRate < 0 || line.vatRate > 100) {
                currentErrors.vatRate = t("common.invalid_format");
            }

            if (line.vatRate === 0 && line.nature === "") {
                currentErrors.nature = t("common.required");
            }

            if (line.vatRate > 0 && line.nature !== "") {
                currentErrors.nature = t("common.invalid_format");
            }

            if (Object.keys(currentErrors).length > 0) {
                lineErrors[index] = currentErrors;
            }
        });

        if (lineErrors.length > 0) {
            errors.lines = lineErrors;
        }

        documents.forEach((document, index) => {
            const currentErrors: InvoiceDocumentErrorMap = {};
            const hasDocumentContent = Boolean(
                document.file ||
                    document.relatedDocumentType ||
                    document.idDocumento.trim() ||
                    document.riferimentoNumeroLinea.length > 0 ||
                    document.data.trim() ||
                    document.numItem.trim() ||
                    document.codiceCommessaConvenzione.trim() ||
                    document.codiceCUP.trim() ||
                    document.codiceCIG.trim()
            );

            if (!hasDocumentContent) return;

            if (!document.file && !document.relatedDocumentType) {
                currentErrors.relatedDocumentType = t("common.required");
            }

            if (document.relatedDocumentType && !document.idDocumento.trim()) {
                currentErrors.idDocumento = t("common.required");
            }

            const referenceErrors: string[] = [];
            document.riferimentoNumeroLinea.forEach((reference, referenceIndex) => {
                const riferimentoNumeroLinea = Number.parseInt(reference.trim(), 10);
                if (
                    !Number.isInteger(riferimentoNumeroLinea) ||
                    riferimentoNumeroLinea < 1 ||
                    riferimentoNumeroLinea > lines.length
                ) {
                    referenceErrors[referenceIndex] = t("edit.reference_line_invalid");
                }
            });
            if (referenceErrors.length > 0) currentErrors.riferimentoNumeroLinea = referenceErrors;

            if (document.data.trim() && Number.isNaN(new Date(document.data).getTime())) {
                currentErrors.data = t("common.invalid_format");
            }

            if (Object.keys(currentErrors).length > 0) {
                documentErrors[index] = currentErrors;
            }
        });

        if (documentErrors.length > 0) {
            errors.documents = documentErrors;
        }

        return errors;
    };

    const getBackendErrorMessage = (error: unknown) => {
        if (error && typeof error === "object") {
            const body = (error as { body?: unknown }).body;
            if (body && typeof body === "object" && "message" in body && typeof (body as {
                message?: unknown
            }).message === "string") {
                return (body as { message: string }).message;
            }
        }

        if (error instanceof Error && error.message) return error.message;
        return t("common.no_data");
    };

    const executeSubmit = async (
        mode: 0 | 1,
        saveProfileFlag: boolean
    ) => {
        if (!token) {
            setSubmitError(t("common.no_data"));
            return;
        }

        const payload = buildInvoiceSubmissionPayload(
            {
                invoiceNumber,
                issueDate,
                currency,
                documentType,
                paymentMethod,
                client,
                lines,
                attachments: [],
                documents,
                esigibilita_iva: splitPayment ? "S" : "I",
                paymentDetails: visiblePaymentDetailFields.length > 0 ? normalizedCurrentPaymentDetails : null,
                savePaymentProfile: saveProfileFlag,
            },
            mode
        );

        setIsSubmitting(true);
        setSubmittingMode(mode);
        setSubmitError(null);

        try {
            await apiPost(ENDPOINTS.invoices, payload, token);

            if (mode === 1) {
                toast({
                    title: t("edit.save_draft_success_title"),
                    description: t("edit.save_draft_success_description"),
                });
            } else {
                toast({
                    title: t("edit.send_success_title"),
                    description: t("edit.send_success_description"),
                });
            }

            navigate("/invoices");
        } catch (error) {
            setSubmitError(getBackendErrorMessage(error));
        } finally {
            setIsSubmitting(false);
            setSubmittingMode(null);
        }
    };

    const handleSubmit = async (mode: 0 | 1) => {
        if (attachmentLoading) {
            setSubmitError(t("common.loading"));
            return;
        }

        const errors = validateForm();
        const hasErrors = Boolean(
            errors.invoiceNumber ||
            errors.issueDate ||
            errors.currency ||
            errors.documentType ||
            errors.paymentMethod ||
            errors.clientType ||
            errors.clientFirstName ||
            errors.clientLastName ||
            errors.clientCompanyName ||
            errors.clientVat ||
            errors.clientTaxCode ||
            errors.clientAddress ||
            errors.clientCity ||
            errors.clientPostalCode ||
            errors.clientProvince ||
            errors.clientCountry ||
            errors.clientPec ||
            errors.clientRecipientCode ||
            (errors.paymentDetails && Object.values(errors.paymentDetails).some(Boolean)) ||
            errors.general ||
            errors.lines?.some((item) => item && Object.keys(item).length > 0) ||
            errors.documents?.some((item) => item && Object.keys(item).length > 0)
        );

        if (hasErrors) {
            setValidationErrors(errors);
            setSubmitError(errors.general ?? null);
            return;
        }

        if (savePaymentProfile && selectedPaymentProfile && hasSelectedProfilePaymentDetailsChanges) {
            setPendingSubmitMode(mode);
            setOverwriteProfileDialogOpen(true);
            return;
        }

        await executeSubmit(mode, savePaymentProfile);
    };

    const handleConfirmOverwriteProfile = async () => {
        if (pendingSubmitMode === null) return;
        setOverwriteProfileDialogOpen(false);
        const mode = pendingSubmitMode;
        setPendingSubmitMode(null);
        await executeSubmit(mode, true);
    };

    const fieldErrorClass = (hasError?: string) => (hasError ? "border-destructive focus-visible:ring-destructive" : "");

    return (
        <div className="max-w-5xl space-y-5">
            <PageHeader
                title={isNewInvoice ? t("edit.new_invoice") : t("edit.edit_invoice")}
                actions={renderFormActions()}
            />

            {submitError && (
                <div
                    className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive flex items-start gap-3">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0"/>
                    <span>{submitError}</span>
                </div>
            )}

            <AlertDialog open={overwriteProfileDialogOpen} onOpenChange={setOverwriteProfileDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{t("payment.overwrite_alert_title")}</AlertDialogTitle>
                        <AlertDialogDescription>{t("payment.overwrite_alert_description")}</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setPendingSubmitMode(null)}>
                            {t("payment.overwrite_alert_cancel")}
                        </AlertDialogCancel>
                        <AlertDialogAction onClick={() => void handleConfirmOverwriteProfile()}>
                            {t("payment.overwrite_alert_proceed")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <div className="border border-border rounded-lg bg-card p-5 space-y-4">
                <div className="flex items-center justify-between gap-4">
                    <h3 className="text-sm font-semibold">{t("edit.document_data")}</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm font-medium mb-1.5 block">{t("edit.invoice_number")}</label>
                        <Input
                            value={invoiceNumber}
                            onChange={(e) => {
                                invoiceNumberTouchedRef.current = true;
                                setInvoiceNumber(e.target.value);
                            }}
                            placeholder={t("edit.invoice_number_placeholder")}
                            className={fieldErrorClass(validationErrors.invoiceNumber)}
                            maxLength={20}
                        />
                        {validationErrors.invoiceNumber &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.invoiceNumber}</p>}
                    </div>

                    <div>
                        <label className="text-sm font-medium mb-1.5 block">{t("edit.issue_date")}</label>
                        <Input
                            type="date"
                            value={issueDate}
                            onChange={(e) => setIssueDate(e.target.value)}
                            className={fieldErrorClass(validationErrors.issueDate)}
                        />
                        {validationErrors.issueDate &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.issueDate}</p>}
                    </div>

                    <div>
                        <label className="text-sm font-medium mb-1.5 block">{t("edit.currency")}</label>
                        <Select value={currency}
                                onValueChange={(value) => setCurrency(value as (typeof currencyOptions)[number])}>
                            <SelectTrigger className={fieldErrorClass(validationErrors.currency)}>
                                <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                                {currencyOptions.map((value) => (
                                    <SelectItem key={value} value={value}>
                                        {value}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {validationErrors.currency &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.currency}</p>}
                    </div>

                    <div>
                        <label className="text-sm font-medium mb-1.5 block">{t("edit.document_type")}</label>
                        <Select value={documentType}
                                onValueChange={(value) => setDocumentType(value as TipoDocumentoValue)}>
                            <SelectTrigger className={fieldErrorClass(validationErrors.documentType)}>
                                <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                                {documentTypeOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {validationErrors.documentType &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.documentType}</p>}
                    </div>

                    <div>
                        <label className="text-sm font-medium mb-1.5 block">{t("edit.payment_method")}</label>
                        <Select
                            value={paymentMethod}
                            onValueChange={(value) => setPaymentMethod(value as PaymentMethodValue)}
                        >
                            <SelectTrigger className={fieldErrorClass(validationErrors.paymentMethod)}>
                                <SelectValue placeholder="—"/>
                            </SelectTrigger>
                            <SelectContent>
                                {paymentMethodOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.value} — {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {validationErrors.paymentMethod &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.paymentMethod}</p>}
                    </div>

                    <div>
                        <label className="text-sm font-medium mb-1.5 block">{t("inv.split_payment")}</label>
                        <div className="flex items-center space-x-2 h-10">
                            <Checkbox
                                id="splitPayment"
                                checked={splitPayment}
                                onCheckedChange={(checked) => setSplitPayment(checked === true)}
                            />
                            <label
                                htmlFor="splitPayment"
                                className="text-sm text-muted-foreground cursor-pointer"
                            >
                                {t("inv.split_payment_desc")}
                            </label>
                        </div>
                    </div>

                    {visiblePaymentDetailFields.length > 0 && (
                        <div className="md:col-span-2 rounded-md border border-border bg-muted/20 p-4">
                            <div className="mb-3 flex items-center justify-between gap-3 flex-wrap">
                                <h4 className="text-sm font-semibold">{t("payment.details_section_title")}</h4>
                                {selectedPaymentProfile && hasSelectedProfilePaymentDetailsChanges && (
                                    <Button type="button" variant="outline" size="sm" onClick={resetPaymentDetailsFromProfile}>
                                        {t("payment.reset_profile_changes")}
                                    </Button>
                                )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {visiblePaymentDetailFields.map((field) => {
                                    const hasError = validationErrors.paymentDetails?.[field];
                                    const isRequired = requiredPaymentDetailFields.includes(field);
                                    const label = paymentDetailsFieldLabels[field];
                                    return (
                                        <div key={field}>
                                            <label className="text-sm font-medium mb-1.5 block">
                                                {isRequired ? `${label} *` : label}
                                            </label>
                                            <Input
                                                value={paymentDetails[field]}
                                                onChange={(e) => updatePaymentDetailField(field, e.target.value)}
                                                className={fieldErrorClass(hasError)}
                                                placeholder={label}
                                            />
                                            {hasError && (
                                                <p className="mt-1 text-xs text-destructive">{hasError}</p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                            {showSavePaymentProfileCheckbox && (
                                <div className="mt-4 flex items-start gap-2">
                                    <Checkbox
                                        id="savePaymentProfile"
                                        checked={savePaymentProfile}
                                        onCheckedChange={(checked) => setSavePaymentProfile(checked === true)}
                                    />
                                    <label htmlFor="savePaymentProfile" className="text-sm text-muted-foreground cursor-pointer">
                                        {t("payment.save_for_next_invoices")}
                                    </label>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="rounded-md border border-border bg-muted/20 p-4 space-y-4">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                        <div>
                            <h3 className="text-sm font-semibold">{t("edit.documents_section")}</h3>
                            <p className="text-xs text-muted-foreground">{t("edit.attachments_hint")}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <input
                                ref={documentInputRef}
                                type="file"
                                accept={ALLOWED_ATTACHMENT_ACCEPT}
                                multiple
                                className="hidden"
                                onChange={(event) => void handleDocumentFileSelect(event)}
                            />
                            <Button variant="outline" type="button" onClick={() => openDocumentFilePicker()}
                                    disabled={attachmentLoading}>
                                <FileUp className="h-4 w-4 mr-2"/>
                                {attachmentLoading ? t("common.loading") : t("edit.add_file")}
                            </Button>
                            <Button variant="outline" type="button" onClick={addEmptyDocument}
                                    disabled={attachmentLoading}>
                                <Plus className="h-4 w-4 mr-2"/>
                                {t("edit.add_related_document")}
                            </Button>
                        </div>
                    </div>

                    {attachmentError && <p className="text-xs text-destructive">{attachmentError}</p>}

                    {documents.length > 0 ? (
                        <div className="space-y-3">
                            {documents.map((document, index) => {
                                const documentError = validationErrors.documents?.[index];
                                    const hasRelatedType = Boolean(document.relatedDocumentType);
                                const fileSizeLabel = document.file ? `${Math.round(document.file.size / 1024)} KB` : "";
                                const fileTypeLabel = document.file
                                    ? (document.file.mimeType.split("/").pop() || t("common.file")).toUpperCase()
                                    : "";

                                return (
                                    <div
                                        key={`${document.file?.fileName ?? "document"}-${index}`}
                                        className="rounded-md border border-border bg-background p-4 space-y-4"
                                    >
                                        <div className="flex items-start justify-between gap-4 flex-wrap">
                                            <div className="min-w-0">
                                                <p className="font-medium truncate">
                                                    {document.file?.fileName ?? t("edit.document_card")}
                                                </p>
                                                {document.file ? (
                                                    <p className="text-xs text-muted-foreground">
                                                        {fileTypeLabel} - {fileSizeLabel}
                                                    </p>
                                                ) : null}
                                            </div>

                                            <div className="flex items-center gap-2 flex-wrap">
                                                <Button
                                                    variant="outline"
                                                    type="button"
                                                    onClick={() => openDocumentFilePicker(index)}
                                                    disabled={attachmentLoading}
                                                >
                                                    <FileUp className="h-4 w-4 mr-2"/>
                                                    {t("edit.add_file_to_document")}
                                                </Button>
                                                {document.file && (
                                                    <Button
                                                        variant="ghost"
                                                        type="button"
                                                        onClick={() => removeDocumentFile(index)}
                                                        disabled={attachmentLoading}
                                                    >
                                                        <X className="h-4 w-4 mr-2"/>
                                                        {t("edit.remove_file")}
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    type="button"
                                                    onClick={() => removeDocument(index)}
                                                    disabled={attachmentLoading}
                                                    aria-label={t("edit.remove_document")}
                                                >
                                                    <Trash2 className="h-4 w-4"/>
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="md:col-span-2">
                                                <label className="text-sm font-medium mb-1.5 block">
                                                    {t("edit.related_document_type")}
                                                </label>
                                                <Select
                                                    value={document.relatedDocumentType}
                                                    onValueChange={(value) =>
                                                        updateDocumentField(
                                                            index,
                                                            "relatedDocumentType",
                                                            value as RelatedDocumentTypeValue
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger className={fieldErrorClass(documentError?.relatedDocumentType)}>
                                                        <SelectValue placeholder="—"/>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {relatedDocumentTypeOptions.map((option) => (
                                                            <SelectItem key={option.value} value={option.value}>
                                                                {option.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {documentError?.relatedDocumentType && (
                                                    <p className="mt-1 text-xs text-destructive">{documentError.relatedDocumentType}</p>
                                                )}
                                            </div>

                                            {hasRelatedType && (
                                                <>
                                                    <div className="md:col-span-2">
                                                        <label className="text-sm font-medium mb-1.5 block">
                                                            {t("edit.document_identifier")}
                                                        </label>
                                                        <Input
                                                            value={document.idDocumento}
                                                            onChange={(e) => updateDocumentField(index, "idDocumento", e.target.value)}
                                                            placeholder={t("edit.document_identifier_placeholder")}
                                                            className={fieldErrorClass(documentError?.idDocumento)}
                                                        />
                                                        {documentError?.idDocumento && (
                                                            <p className="mt-1 text-xs text-destructive">{documentError.idDocumento}</p>
                                                        )}
                                                    </div>

                                                    <div className="md:col-span-2">
                                                        <Collapsible
                                                            open={document.advancedOpen}
                                                            onOpenChange={(open) =>
                                                                updateDocumentField(index, "advancedOpen", open)
                                                            }
                                                        >
                                                            <CollapsibleTrigger asChild>
                                                                <Button
                                                                    variant="ghost"
                                                                    type="button"
                                                                    className="px-0 hover:bg-transparent gap-2"
                                                                >
                                                                    <ChevronDown
                                                                        className={cn(
                                                                            "h-4 w-4 transition-transform",
                                                                            document.advancedOpen && "rotate-180"
                                                                        )}
                                                                    />
                                                                    {t("edit.advanced_fields")}
                                                                </Button>
                                                            </CollapsibleTrigger>

                                                            <CollapsibleContent className="pt-4">
                                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                    <div>
                                                                        <label className="text-sm font-medium mb-1.5 block">
                                                                            {t("edit.reference_line")}
                                                                        </label>
                                                                        <div className="space-y-2">
                                                                            {document.riferimentoNumeroLinea.map((reference, referenceIndex) => (
                                                                                <div key={referenceIndex} className="flex items-start gap-2">
                                                                                    <Select
                                                                                        value={reference}
                                                                                        onValueChange={(value) => updateDocumentLineReference(index, referenceIndex, value)}
                                                                                    >
                                                                                        <SelectTrigger className={fieldErrorClass(documentError?.riferimentoNumeroLinea?.[referenceIndex])}>
                                                                                            <SelectValue placeholder={t("edit.select_invoice_line")}/>
                                                                                        </SelectTrigger>
                                                                                        <SelectContent>
                                                                                            {invoiceLineOptions.map((option) => (
                                                                                                <SelectItem key={option.value} value={option.value}>
                                                                                                    {option.label}
                                                                                                </SelectItem>
                                                                                            ))}
                                                                                        </SelectContent>
                                                                                    </Select>
                                                                                    <Button
                                                                                        variant="ghost"
                                                                                        size="icon"
                                                                                        type="button"
                                                                                        onClick={() => removeDocumentLineReference(index, referenceIndex)}
                                                                                        aria-label={t("common.delete")}
                                                                                    >
                                                                                        <Trash2 className="h-4 w-4"/>
                                                                                    </Button>
                                                                                </div>
                                                                            ))}
                                                                            <Button variant="outline" type="button" onClick={() => addDocumentLineReference(index)}>
                                                                                <Plus className="h-4 w-4 mr-2"/>
                                                                                {t("edit.add_line")}
                                                                            </Button>
                                                                        </div>
                                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                                            {t("edit.reference_line_hint")}
                                                                        </p>
                                                                        {documentError?.riferimentoNumeroLinea?.map((referenceError, referenceIndex) =>
                                                                            referenceError ? (
                                                                                <p key={referenceIndex} className="mt-1 text-xs text-destructive">
                                                                                    {referenceError}
                                                                                </p>
                                                                            ) : null
                                                                        )}
                                                                    </div>

                                                                    <div>
                                                                        <label className="text-sm font-medium mb-1.5 block">
                                                                            {t("edit.document_date")}
                                                                        </label>
                                                                        <Input
                                                                            type="date"
                                                                            value={document.data}
                                                                            onChange={(e) => updateDocumentField(index, "data", e.target.value)}
                                                                            className={fieldErrorClass(documentError?.data)}
                                                                        />
                                                                        {documentError?.data && (
                                                                            <p className="mt-1 text-xs text-destructive">{documentError.data}</p>
                                                                        )}
                                                                    </div>

                                                                    <div>
                                                                        <label className="text-sm font-medium mb-1.5 block">
                                                                            {t("edit.document_item_number")}
                                                                        </label>
                                                                        <Input
                                                                            value={document.numItem}
                                                                            onChange={(e) => updateDocumentField(index, "numItem", e.target.value)}
                                                                            className={fieldErrorClass(documentError?.numItem)}
                                                                        />
                                                                        {documentError?.numItem && (
                                                                            <p className="mt-1 text-xs text-destructive">{documentError.numItem}</p>
                                                                        )}
                                                                    </div>

                                                                    <div>
                                                                        <label className="text-sm font-medium mb-1.5 block">
                                                                            {t("edit.document_commessa_code")}
                                                                        </label>
                                                                        <Input
                                                                            value={document.codiceCommessaConvenzione}
                                                                            onChange={(e) =>
                                                                                updateDocumentField(index, "codiceCommessaConvenzione", e.target.value)
                                                                            }
                                                                            className={fieldErrorClass(documentError?.codiceCommessaConvenzione)}
                                                                        />
                                                                        {documentError?.codiceCommessaConvenzione && (
                                                                            <p className="mt-1 text-xs text-destructive">
                                                                                {documentError.codiceCommessaConvenzione}
                                                                            </p>
                                                                        )}
                                                                    </div>

                                                                    <div>
                                                                        <label className="text-sm font-medium mb-1.5 block">
                                                                            {t("edit.document_cup")}
                                                                        </label>
                                                                        <Input
                                                                            value={document.codiceCUP}
                                                                            onChange={(e) => updateDocumentField(index, "codiceCUP", e.target.value)}
                                                                            className={fieldErrorClass(documentError?.codiceCUP)}
                                                                        />
                                                                        {documentError?.codiceCUP && (
                                                                            <p className="mt-1 text-xs text-destructive">{documentError.codiceCUP}</p>
                                                                        )}
                                                                    </div>

                                                                    <div>
                                                                        <label className="text-sm font-medium mb-1.5 block">
                                                                            {t("edit.document_cig")}
                                                                        </label>
                                                                        <Input
                                                                            value={document.codiceCIG}
                                                                            onChange={(e) => updateDocumentField(index, "codiceCIG", e.target.value)}
                                                                            className={fieldErrorClass(documentError?.codiceCIG)}
                                                                        />
                                                                        {documentError?.codiceCIG && (
                                                                            <p className="mt-1 text-xs text-destructive">{documentError.codiceCIG}</p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </CollapsibleContent>
                                                        </Collapsible>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-xs text-muted-foreground">{t("edit.no_documents")}</p>
                    )}
                </div>
            </div>


            <div className="border border-border rounded-lg bg-card p-5 space-y-4">
                <h3 className="text-sm font-semibold">{t("edit.client_data")}</h3>
                <div
                    className="text-xs text-muted-foreground">{isPrivateClient ? t("edit.client_hint_private") : t("edit.client_hint_company")}</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <label className="text-sm font-medium mb-1.5 block">{t("edit.client_type")}</label>
                        <Select
                            value={client.clientType}
                            onValueChange={(value) => {
                                setClient((current) => ({...current, clientType: value as ClientTypeValue}));
                                setClientTouched((current) => ({...current, clientType: true}));
                                setClientAutocompleteOpen(false);
                                setActiveClientField(null);
                                setClientQuery("");
                                setClients([]);
                                setClientsError(null);
                            }}
                        >
                            <SelectTrigger className={fieldErrorClass(validationErrors.clientType)}>
                                <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                                {clientTypeOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {validationErrors.clientType &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.clientType}</p>}
                    </div>

                    {isPrivateClient ? (
                        <>
                            <div className="relative">
                                <label className="text-sm font-medium mb-1.5 block">{t("edit.first_name")}</label>
                                <Input
                                    ref={clientSearchInputRef}
                                    value={client.firstName}
                                    onFocus={() => openClientAutocomplete("firstName")}
                                    onChange={(e) => {
                                        setClientAutocompleteOpen(true);
                                        setActiveClientField("firstName");
                                        setClientQuery(e.target.value);
                                        updateClientField("firstName", e.target.value);
                                    }}
                                    onBlur={() => markClientTouched("firstName", client.firstName)}
                                    className={fieldErrorClass(clientFieldInvalid("firstName") ? clientFieldError("firstName") : undefined)}
                                />
                                {validationErrors.clientFirstName &&
                                    <p className="mt-1 text-xs text-destructive">{validationErrors.clientFirstName}</p>}
                                {clientAutocompleteOpen && activeClientField === "firstName" && renderClientSuggestions()}
                            </div>

                            <div className="relative">
                                <label className="text-sm font-medium mb-1.5 block">{t("edit.last_name")}</label>
                                <Input
                                    value={client.lastName}
                                    onFocus={() => openClientAutocomplete("lastName")}
                                    onChange={(e) => {
                                        setClientAutocompleteOpen(true);
                                        setActiveClientField("lastName");
                                        setClientQuery(e.target.value);
                                        updateClientField("lastName", e.target.value);
                                    }}
                                    onBlur={() => markClientTouched("lastName", client.lastName)}
                                    className={fieldErrorClass(clientFieldInvalid("lastName") ? clientFieldError("lastName") : undefined)}
                                />
                                {validationErrors.clientLastName &&
                                    <p className="mt-1 text-xs text-destructive">{validationErrors.clientLastName}</p>}
                                {clientAutocompleteOpen && activeClientField === "lastName" && renderClientSuggestions()}
                            </div>

                            <div className="md:col-span-2 relative">
                                <label className="text-sm font-medium mb-1.5 block">{t("edit.tax_code")}</label>
                                <Input
                                    value={client.taxCode}
                                    onFocus={() => openClientAutocomplete("taxCode")}
                                    onChange={(e) => {
                                        setClientAutocompleteOpen(true);
                                        setActiveClientField("taxCode");
                                        setClientQuery(e.target.value);
                                        updateClientField("taxCode", e.target.value);
                                    }}
                                    onBlur={() => markClientTouched("taxCode", client.taxCode)}
                                    className={fieldErrorClass(clientFieldInvalid("taxCode") ? clientFieldError("taxCode") : undefined)}
                                    placeholder="Codice fiscale o P.IVA"
                                />
                                {validationErrors.clientTaxCode &&
                                    <p className="mt-1 text-xs text-destructive">{validationErrors.clientTaxCode}</p>}
                                {clientAutocompleteOpen && activeClientField === "taxCode" && renderClientSuggestions()}
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="md:col-span-2 relative">
                                <label className="text-sm font-medium mb-1.5 block">{t("edit.company_name")}</label>
                                <Input
                                    value={client.companyName}
                                    onFocus={() => openClientAutocomplete("companyName")}
                                    onChange={(e) => {
                                        setClientAutocompleteOpen(true);
                                        setActiveClientField("companyName");
                                        setClientQuery(e.target.value);
                                        updateClientField("companyName", e.target.value);
                                    }}
                                    onBlur={() => markClientTouched("companyName", client.companyName)}
                                    className={fieldErrorClass(clientFieldInvalid("companyName") ? clientFieldError("companyName") : undefined)}
                                />
                                {validationErrors.clientCompanyName &&
                                    <p className="mt-1 text-xs text-destructive">{validationErrors.clientCompanyName}</p>}
                                {clientAutocompleteOpen && activeClientField === "companyName" && renderClientSuggestions()}
                            </div>

                            <div className="relative">
                                <label className="text-sm font-medium mb-1.5 block">{t("edit.vat_number")}</label>
                                <Input
                                    value={client.vatNumber}
                                    onFocus={() => openClientAutocomplete("vatNumber")}
                                    onChange={(e) => {
                                        setClientAutocompleteOpen(true);
                                        setActiveClientField("vatNumber");
                                        setClientQuery(e.target.value);
                                        updateClientField("vatNumber", e.target.value);
                                    }}
                                    onBlur={() => markClientTouched("vatNumber", client.vatNumber)}
                                    className={fieldErrorClass(clientFieldInvalid("vatNumber") ? clientFieldError("vatNumber") : undefined)}
                                />
                                {validationErrors.clientVat &&
                                    <p className="mt-1 text-xs text-destructive">{validationErrors.clientVat}</p>}
                                {clientAutocompleteOpen && activeClientField === "vatNumber" && renderClientSuggestions()}
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-1.5 block">{t("edit.tax_code")}</label>
                                <div className="relative">
                                    <Input
                                        value={client.taxCode}
                                        onFocus={() => openClientAutocomplete("taxCode")}
                                        onChange={(e) => {
                                            setClientAutocompleteOpen(true);
                                            setActiveClientField("taxCode");
                                            setClientQuery(e.target.value);
                                            updateClientField("taxCode", e.target.value);
                                        }}
                                        onBlur={() => markClientTouched("taxCode", client.taxCode)}
                                        placeholder="Facoltativo"
                                        className={fieldErrorClass(clientFieldInvalid("taxCode") ? clientFieldError("taxCode") : undefined)}
                                    />
                                    {clientAutocompleteOpen && activeClientField === "taxCode" && renderClientSuggestions()}
                                </div>
                                {validationErrors.clientTaxCode &&
                                    <p className="mt-1 text-xs text-destructive">{validationErrors.clientTaxCode}</p>}
                            </div>
                        </>
                    )}

                    <div className="md:col-span-2">
                        <label className="text-sm font-medium mb-1.5 block">{t("edit.address")}</label>
                        <Textarea value={client.address} onChange={(e) => updateClientField("address", e.target.value)}
                                  onBlur={() => markClientTouched("address", client.address)}
                                  className={fieldErrorClass(clientFieldInvalid("address") ? clientFieldError("address") : undefined)}/>
                        {validationErrors.clientAddress &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.clientAddress}</p>}
                    </div>

                    <div>
                        <label className="text-sm font-medium mb-1.5 block">{t("edit.city")}</label>
                        <Input value={client.city} onChange={(e) => updateClientField("city", e.target.value)}
                               onBlur={() => markClientTouched("city", client.city)}
                               className={fieldErrorClass(clientFieldInvalid("city") ? clientFieldError("city") : undefined)}/>
                        {validationErrors.clientCity &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.clientCity}</p>}
                    </div>

                    <div>
                        <label className="text-sm font-medium mb-1.5 block">{t("edit.postal_code")}</label>
                        <Input value={client.postalCode}
                               onChange={(e) => updateClientField("postalCode", e.target.value)}
                               onBlur={() => markClientTouched("postalCode", client.postalCode)}
                               className={fieldErrorClass(clientFieldInvalid("postalCode") ? clientFieldError("postalCode") : undefined)}/>
                        {validationErrors.clientPostalCode &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.clientPostalCode}</p>}
                    </div>

                    <div>
                        <label className="text-sm font-medium mb-1.5 block">{t("edit.province")}</label>
                        <Input value={client.province} onChange={(e) => updateClientField("province", e.target.value)}
                               onBlur={() => markClientTouched("province", client.province)}
                               className={fieldErrorClass(clientFieldInvalid("province") ? clientFieldError("province") : undefined)}/>
                        {validationErrors.clientProvince &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.clientProvince}</p>}
                    </div>

                    <div>
                        <label className="text-sm font-medium mb-1.5 block">{t("edit.country")}</label>
                        <Input value={client.country} onChange={(e) => updateClientField("country", e.target.value)}
                               onBlur={() => markClientTouched("country", client.country)}
                               className={fieldErrorClass(clientFieldInvalid("country") ? clientFieldError("country") : undefined)}/>
                        {validationErrors.clientCountry &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.clientCountry}</p>}
                    </div>

                    <div>
                        <label className="text-sm font-medium mb-1.5 block">{t("edit.pec")} {isPrivateClient ?
                            <span className="text-muted-foreground">({t("common.optional")})</span> : null}</label>
                        <Input value={client.pec} onChange={(e) => updateClientField("pec", e.target.value)}
                               onBlur={() => markClientTouched("pec", client.pec)}
                               className={fieldErrorClass(clientFieldInvalid("pec") ? clientFieldError("pec") : undefined)}
                               placeholder={isPrivateClient ? "0000000" : undefined}/>
                        {validationErrors.clientPec &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.clientPec}</p>}
                    </div>

                    <div>
                        <label
                            className="text-sm font-medium mb-1.5 block">{t("edit.recipient_code")} {isPrivateClient ?
                            <span className="text-muted-foreground">({t("common.optional")})</span> : null}</label>
                        <Input value={client.recipientCode}
                               onChange={(e) => updateClientField("recipientCode", e.target.value)}
                               onBlur={() => markClientTouched("recipientCode", client.recipientCode)}
                               className={fieldErrorClass(clientFieldInvalid("recipientCode") ? clientFieldError("recipientCode") : undefined)}
                               placeholder={isPrivateClient ? "0000000" : undefined}/>
                        {validationErrors.clientRecipientCode &&
                            <p className="mt-1 text-xs text-destructive">{validationErrors.clientRecipientCode}</p>}
                    </div>
                </div>
            </div>

            <div className="border border-border rounded-lg bg-card p-5 space-y-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                    <h3 className="text-sm font-semibold">{t("edit.lines")}</h3>
                    <Button variant="outline" size="sm" onClick={addLine} type="button" className="gap-1">
                        <Plus className="h-3 w-3"/> {t("edit.add_line")}
                    </Button>
                </div>

                {validationErrors.general && <p className="text-sm text-destructive">{validationErrors.general}</p>}

                <div className="space-y-4">
                    {lines.map((line, index) => {
                        const lineError = validationErrors.lines?.[index];

                        return (
                            <div key={index} className="rounded-md border border-border p-4 space-y-3">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                                    <div className="md:col-span-12">
                                        <label
                                            className="text-sm font-medium mb-1.5 block">{t("edit.description")}</label>
                                        <Textarea
                                            value={line.description}
                                            onChange={(e) => updateLine(index, "description", e.target.value)}
                                            className={fieldErrorClass(lineError?.description)}
                                        />
                                        {lineError?.description &&
                                            <p className="mt-1 text-xs text-destructive">{lineError.description}</p>}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="text-sm font-medium mb-1.5 block">{t("edit.qty")}</label>
                                        <Input
                                            type="number"
                                            min={1}
                                            step={1}
                                            value={line.quantity}
                                            onChange={(e) => updateLine(index, "quantity", Number(e.target.value))}
                                            onFocus={(e) => e.currentTarget.select()}
                                            className={fieldErrorClass(lineError?.quantity)}
                                        />
                                        {lineError?.quantity &&
                                            <p className="mt-1 text-xs text-destructive">{lineError.quantity}</p>}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label
                                            className="text-sm font-medium mb-1.5 block">{t("edit.unit_measure")}</label>
                                        <Input
                                            value={line.unitMeasure}
                                            onChange={(e) => updateLine(index, "unitMeasure", e.target.value)}
                                            className={fieldErrorClass(lineError?.unitMeasure)}
                                        />
                                        {lineError?.unitMeasure &&
                                            <p className="mt-1 text-xs text-destructive">{lineError.unitMeasure}</p>}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="text-sm font-medium mb-1.5 block">{t("edit.price")}</label>
                                        <Input
                                            type="number"
                                            min={0}
                                            step={0.01}
                                            value={line.unitPrice === 0 ? "" : line.unitPrice}
                                            onChange={(e) => updateLine(
                                                index,
                                                "unitPrice",
                                                e.target.value === "" ? 0 : Number(e.target.value))}
                                            onFocus={(e) => e.currentTarget.select()}
                                            className={fieldErrorClass(lineError?.unitPrice)}
                                        />
                                        {lineError?.unitPrice &&
                                            <p className="mt-1 text-xs text-destructive">{lineError.unitPrice}</p>}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="text-sm font-medium mb-1.5 block">{t("edit.vat")}</label>
                                        <div
                                            className="flex h-10 w-full items-center rounded-md border border-border bg-muted/50 px-3 text-sm text-muted-foreground select-none">
                                            {line.vatRate}%
                                        </div>
                                    </div>

                                    <div className="md:col-span-3">
                                        <label className="text-sm font-medium mb-1.5 block">{t("edit.nature")}</label>
                                        <Select
                                            value={line.nature || VAT_PRESET_OPTIONS.find((option) => option.vatRate === line.vatRate)?.value || ""}
                                            onValueChange={(value) => {
                                                const selectedPreset = VAT_PRESET_OPTIONS.find((option) => option.value === value);

                                                if (selectedPreset) {
                                                    updateLine(index, "vatRate", selectedPreset.vatRate);
                                                    updateLine(index, "nature", "");
                                                    return;
                                                }

                                                updateLine(index, "vatRate", 0);
                                                updateLine(index, "nature", value as NaturaValue);
                                            }}
                                        >
                                            <SelectTrigger className={fieldErrorClass(lineError?.nature)}>
                                                <SelectValue placeholder="—"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {VAT_PRESET_OPTIONS.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                                {natureOptions.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.value} — {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {lineError?.nature &&
                                            <p className="mt-1 text-xs text-destructive">{lineError.nature}</p>}
                                    </div>

                                    <div className="md:col-span-1 md:self-end">
                                        {lines.length > 1 && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeLine(index)}
                                                className="h-10 w-10 text-destructive"
                                                type="button"
                                            >
                                                <Trash2 className="h-4 w-4"/>
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                <div className="flex justify-between text-sm border-t border-border pt-3">
                                    <span className="text-muted-foreground">{t("edit.line_total")}</span>
                                    <span
                                        className="font-medium">{moneyFormatter.format(line.quantity * line.unitPrice)}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="border border-border rounded-lg bg-card p-5 space-y-4">
                <h3 className="text-sm font-semibold">{t("edit.summary")}</h3>
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("edit.subtotal")}</span>
                        <span>{moneyFormatter.format(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("edit.vat_amount")}</span>
                        <span>{moneyFormatter.format(vatTotal)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-border text-base font-semibold">
                        <span>{t("edit.grand_total")}</span>
                        <span>{moneyFormatter.format(total)}</span>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 pb-1">
                {renderFormActions()}
            </div>
        </div>
    );
};

export default InvoiceEditor;
