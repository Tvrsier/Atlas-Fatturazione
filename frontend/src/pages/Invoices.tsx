import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/i18n/LanguageContext";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, MoreHorizontal, Eye, Pencil, FileDown, Send, Search, Loader2 } from "lucide-react";
import { apiGet, apiPost, downloadInvoiceDocument, ENDPOINTS, type InvoiceDocumentType } from "@/lib/api";
import { saveResponseAsFile, sanitizeDownloadFilename } from "@/lib/invoice-documents";
import { useToast } from "@/hooks/use-toast";

type InvoiceApiRecord = Record<string, unknown>;

type InvoiceListResponse =
  | InvoiceApiRecord[]
  | {
      data?: unknown;
      items?: unknown;
      invoices?: unknown;
      results?: unknown;
      total?: unknown;
      count?: unknown;
      page?: unknown;
      perPage?: unknown;
    };

interface InvoiceRow {
  id: string;
  number: string;
  clientCode: string;
  client: string;
  date: string;
  amount: string;
  status: string;
  type: string;
  esigibilita_iva?: string;
}

const statusNormalizationMap: Record<string, string> = {
  draft: "draft",
  bozza: "draft",
  ready: "ready",
  issued: "issued",
  cancelled: "cancelled",
  sent: "sent",
  inviata: "sent",
  accepted: "accepted",
  accettata: "accepted",
  approved: "accepted",
  approvato: "accepted",
  rejected: "rejected",
  scartata: "rejected",
};

const isRecord = (value: unknown): value is InvoiceApiRecord =>
  !!value && typeof value === "object" && !Array.isArray(value);

const extractText = (value: unknown, fallback = "-") => {
  if (typeof value === "string") return value.trim() || fallback;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return fallback;
};

const extractInvoiceList = (payload: unknown): InvoiceApiRecord[] => {
  if (Array.isArray(payload)) return payload.filter(isRecord);
  if (!isRecord(payload)) return [];

  for (const key of ["data", "items", "invoices", "results"] as const) {
    const candidate = payload[key];
    if (Array.isArray(candidate)) return candidate.filter(isRecord);
    const nested = extractInvoiceList(candidate);
    if (nested.length > 0) return nested;
  }

  return [];
};

const normalizeStatus = (value: unknown) => {
  const raw = extractText(value, "").toLowerCase();
  return statusNormalizationMap[raw] || raw || "draft";
};

const parseMoneyValue = (value: string) => {
  const cleaned = value.replace(/[€$£\s]/g, "").replace(/[^\d.,-]/g, "");
  if (!cleaned) return null;

  if (/^-?\d{1,3}(\.\d{3})*(,\d+)?$/.test(cleaned)) {
    return Number(cleaned.replace(/\./g, "").replace(",", "."));
  }

  if (/^-?\d+(\.\d+)?$/.test(cleaned)) {
    return Number(cleaned);
  }

  return null;
};

const normalizeAmount = (value: unknown, currencyFormatter: Intl.NumberFormat) => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return currencyFormatter.format(value);
  }

  const text = extractText(value, "-");
  const parsed = parseMoneyValue(text);
  return parsed === null ? text : currencyFormatter.format(parsed);
};

const normalizeDate = (value: unknown, dateFormatter: Intl.DateTimeFormat) => {
  const text = extractText(value, "-");
  if (text === "-") return text;

  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? text : dateFormatter.format(parsed);
};

const normalizeClientLabel = (value: unknown) => {
  if (typeof value === "string" || typeof value === "number") return extractText(value, "-");
  if (!isRecord(value)) return "-";

  const firstName = typeof value.firstName === "string" ? value.firstName.trim() : "";
  const lastName = typeof value.lastName === "string" ? value.lastName.trim() : "";
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
  const candidates = [value.companyName, fullName, value.name, value.clientName, value.businessName, value.recipient];
  return extractText(candidates.find((candidate) => typeof candidate === "string" && candidate.trim()), "-");
};

const normalizeClientCode = (invoice: InvoiceApiRecord) => {
  const client = invoice.client;
  if (isRecord(client)) {
    const code = client.vatNumber ?? client.taxCode ?? client.clientCode;
    return extractText(code, "-");
  }

  return extractText(invoice.clientCode ?? invoice.vatNumber ?? invoice.taxCode, "-");
};

const normalizeInvoice = (
  invoice: InvoiceApiRecord,
  currencyFormatter: Intl.NumberFormat,
  dateFormatter: Intl.DateTimeFormat
): InvoiceRow => {
  const rawType = extractText(
    invoice.type ?? invoice.documentType ?? invoice.docType ?? invoice.kind,
    "Fattura"
  );

  return {
    id: extractText(invoice.id ?? invoice.invoiceId ?? invoice.invoice_number ?? invoice.number ?? invoice.invoiceNumber ?? invoice.docNumber),
    number: extractText(invoice.invoice_number ?? invoice.invoiceNumber ?? invoice.number ?? invoice.docNumber ?? invoice.id ?? invoice.invoiceId),
    clientCode: normalizeClientCode(invoice),
    client: normalizeClientLabel(invoice.client ?? invoice.clientName ?? invoice.customer ?? invoice.companyName ?? invoice.recipient),
    date: normalizeDate(invoice.date ?? invoice.issueDate ?? invoice.invoiceDate ?? invoice.issuedAt ?? invoice.createdAt, dateFormatter),
    amount: normalizeAmount(invoice.amount ?? invoice.total ?? invoice.grandTotal ?? invoice.totalAmount, currencyFormatter),
    status: normalizeStatus(invoice.status ?? invoice.state),
    type: rawType,
    esigibilita_iva: extractText(invoice.esigibilita_iva ?? invoice.esigibilitaIva, ""),
  };
};

const compareInvoiceNumbersDesc = (left: string, right: string) => {
  const a = left.trim();
  const b = right.trim();
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return b.localeCompare(a, undefined, { numeric: true, sensitivity: "base" });
};

const getDownloadKey = (invoiceId: string, documentType: InvoiceDocumentType) =>
  `${invoiceId}:${documentType}`;

const Invoices = () => {
  const { token, isAuthenticated } = useAuth();
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [emptyMessage, setEmptyMessage] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [downloading, setDownloading] = useState<Record<string, boolean>>({});
  const [issuing, setIssuing] = useState<Record<string, boolean>>({});

  const locale = lang === "en" ? "en-GB" : "it-IT";

  const currencyFormatter = useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }),
    [locale]
  );

  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric" }),
    [locale]
  );

  const reloadInvoices = useCallback(() => {
    setReloadTick((value) => value + 1);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setInvoices([]);
      setLoading(false);
      setError(null);
      setEmptyMessage(null);
      return;
    }

    let active = true;

    const loadInvoices = async () => {
      setLoading(true);
      setError(null);
      setEmptyMessage(null);

      try {
        const response = await apiGet<InvoiceListResponse>(ENDPOINTS.invoices, undefined, token);
        if (!active) return;

        const list = extractInvoiceList(response).map((invoice) =>
          normalizeInvoice(invoice, currencyFormatter, dateFormatter)
        );
        list.sort((left, right) => compareInvoiceNumbersDesc(left.number, right.number));
        setInvoices(list);
        setEmptyMessage(list.length === 0 ? t("common.no_data") : null);
      } catch (err) {
        if (!active) return;
        setInvoices([]);
        const status = err instanceof Error ? (err as { status?: number }).status : undefined;
        if (status === 404) {
          setError(null);
          setEmptyMessage(t("inv.no_invoices"));
          return;
        }

        setEmptyMessage(null);
        setError(err instanceof Error ? err.message : t("common.no_data"));
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadInvoices();

    return () => {
      active = false;
    };
  }, [currencyFormatter, dateFormatter, isAuthenticated, reloadTick, t, token]);

  const filtered = useMemo(
    () =>
      invoices.filter((inv) => {
        if (statusFilter !== "all" && inv.status !== statusFilter) return false;
        if (search) {
          const term = search.toLowerCase();
          const matchesClient = inv.client.toLowerCase().includes(term);
          const matchesClientCode = inv.clientCode.toLowerCase().includes(term);
          const matchesId = inv.id.toLowerCase().includes(term);
          if (!matchesClient && !matchesClientCode && !matchesId) return false;
        }
        return true;
      }),
    [invoices, search, statusFilter]
  );

  const statusLabels: Record<string, string> = {
    draft: t("inv.draft"),
    ready: t("inv.ready"),
    issued: t("inv.issued"),
    cancelled: t("inv.cancelled"),
    sent: t("inv.sent"),
    accepted: t("inv.accepted"),
    rejected: t("inv.rejected"),
  };

  const isCreditNote = (type: string) => /nota|credit/i.test(type);

  const handleIssue = async (invoice: InvoiceRow) => {
    if (issuing[invoice.id] || !token) return;
    setIssuing((current) => ({ ...current, [invoice.id]: true }));
    try {
      await apiPost(`/invoices/${encodeURIComponent(invoice.id)}/issue`, {}, token);
      toast({ title: t("inv.issue_success") });
      reloadInvoices();
    } catch (issueError) {
      toast({
        title: t("inv.issue_failed"),
        description: issueError instanceof Error ? issueError.message : t("inv.issue_failed"),
        variant: "destructive",
      });
    } finally {
      setIssuing((current) => ({ ...current, [invoice.id]: false }));
    }
  };

  const handleDownload = async (invoice: InvoiceRow, documentType: InvoiceDocumentType) => {
    const invoiceNumber = invoice.number;
    const key = getDownloadKey(invoice.id, documentType);
    if (downloading[key]) return;

    setDownloading((current) => ({ ...current, [key]: true }));
    try {
      const response = await downloadInvoiceDocument({ id: invoice.id, number: invoiceNumber }, documentType, token ?? undefined);
      const safeNumber = sanitizeDownloadFilename(invoiceNumber);
      await saveResponseAsFile(response, `${safeNumber}.${documentType}`);
    } catch (downloadError) {
      toast({
        variant: "destructive",
        title: `Download ${documentType.toUpperCase()}`,
        description: downloadError instanceof Error
          ? downloadError.message
          : "Impossibile scaricare il documento.",
      });
    } finally {
      setDownloading((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
    }
  };

  return (
    <div>
      <PageHeader
        title={t("inv.title")}
        actions={
          <Button onClick={() => navigate("/invoices/new")} className="gap-2">
            <Plus className="h-4 w-4" /> {t("inv.new")}
          </Button>
        }
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t("inv.filter_client")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] h-9">
              <SelectValue placeholder={t("inv.all_statuses")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("inv.all_statuses")}</SelectItem>
              <SelectItem value="draft">{t("inv.draft")}</SelectItem>
              <SelectItem value="sent">{t("inv.sent")}</SelectItem>
              <SelectItem value="accepted">{t("inv.accepted")}</SelectItem>
              <SelectItem value="rejected">{t("inv.rejected")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      {loading ? (
        <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
          {t("common.loading")}
        </div>
      ) : error ? (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-6 text-sm text-destructive space-y-4">
          <p>{error}</p>
          <Button variant="outline" onClick={reloadInvoices} className="border-destructive/20 text-destructive hover:bg-destructive/10 hover:text-destructive">
            {t("common.retry")}
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
          {emptyMessage ?? t("common.no_data")}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="border border-border rounded-lg bg-card overflow-hidden hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("inv.number")}</TableHead>
                  <TableHead>{t("inv.client")}</TableHead>
                  <TableHead>{t("inv.date")}</TableHead>
                  <TableHead className="text-right">{t("inv.amount")}</TableHead>
                  <TableHead>{t("inv.status")}</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-medium">{inv.number}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{inv.clientCode}</span>
                        {inv.client !== "-" && inv.client !== inv.clientCode && (
                          <span className="text-xs text-muted-foreground">{inv.client}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        {isCreditNote(inv.type) && <StatusBadge status="credit_note" label={t("inv.credit_note")} />}
                        {inv.esigibilita_iva === "S" && <StatusBadge status="info" label={t("inv.split_payment")} />}
                      </div>
                    </TableCell>
                    <TableCell>{inv.date}</TableCell>
                    <TableCell><StatusBadge status={inv.status} label={statusLabels[inv.status] ?? inv.status} /></TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem><Eye className="h-4 w-4 mr-2" />{t("inv.view")}</DropdownMenuItem>
                          {inv.status === "draft" && (
                            <DropdownMenuItem onClick={() => navigate(`/invoices/${inv.id}`)}>
                              <Pencil className="h-4 w-4 mr-2" />{t("inv.edit")}
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            disabled={Boolean(downloading[getDownloadKey(inv.id, "pdf")])}
                            onSelect={() => void handleDownload(inv, "pdf")}
                          >
                            {downloading[getDownloadKey(inv.id, "pdf")] ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FileDown className="h-4 w-4 mr-2" />}
                            {downloading[getDownloadKey(inv.id, "pdf")] ? "Download..." : t("inv.export_pdf")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={Boolean(downloading[getDownloadKey(inv.id, "xml")])}
                            onSelect={() => void handleDownload(inv, "xml")}
                          >
                            {downloading[getDownloadKey(inv.id, "xml")] ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FileDown className="h-4 w-4 mr-2" />}
                            {downloading[getDownloadKey(inv.id, "xml")] ? "Download..." : t("inv.export_xml")}
                          </DropdownMenuItem>
                          {inv.status === "draft" && (
                            <DropdownMenuItem disabled={Boolean(issuing[inv.id])} onSelect={() => void handleIssue(inv)}>
                              {issuing[inv.id] ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                              {t("inv.issue")}
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((inv) => (
              <div key={inv.id} className="border border-border rounded-lg bg-card p-4">
                <div className="flex items-center justify-between mb-2 gap-2">
                  <span className="font-medium text-sm">{inv.id}</span>
                  <StatusBadge status={inv.status} label={statusLabels[inv.status] ?? inv.status} />
                </div>
                <div className="text-sm text-card-foreground">
                  <span>{inv.client}</span>
                  <div className="flex items-center gap-2 mt-1">
                    {isCreditNote(inv.type) && <StatusBadge status="credit_note" label={t("inv.credit_note")} />}
                    {inv.esigibilita_iva === "S" && <StatusBadge status="info" label={t("inv.split_payment")} />}
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2 text-sm">
                  <span className="text-muted-foreground">{inv.date}</span>
                  <span className="font-semibold">{inv.amount}</span>
                </div>
                <div className="flex gap-2 mt-3">
                  {(["pdf", "xml"] as const).map((documentType) => {
                    const key = getDownloadKey(inv.id, documentType);
                    const isDownloading = Boolean(downloading[key]);
                    return (
                      <Button
                        key={documentType}
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="flex-1 gap-2"
                        disabled={isDownloading}
                        aria-label={`Scarica ${documentType.toUpperCase()} fattura ${inv.number}`}
                        onClick={() => void handleDownload(inv, documentType)}
                      >
                        {isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
                        {isDownloading ? "Download..." : documentType.toUpperCase()}
                      </Button>
                    );
                  })}
                </div>
                {inv.status === "draft" && (
                  <Button
                    type="button"
                    className="w-full mt-2 gap-2"
                    disabled={Boolean(issuing[inv.id])}
                    onClick={() => void handleIssue(inv)}
                  >
                    {issuing[inv.id] ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    {t("inv.issue")}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Invoices;
