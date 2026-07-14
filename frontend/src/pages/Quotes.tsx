import { useLanguage } from "@/i18n/LanguageContext";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, MoreHorizontal, Eye, Pencil, FileDown, ArrowRightLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const mockQuotes = [
  { id: "P-045", client: "NovaTech S.r.l.", date: "12/11/2024", amount: "€ 7.320,00", status: "In attesa", validUntil: "12/12/2024" },
  { id: "P-044", client: "Studio Bianchi", date: "05/11/2024", amount: "€ 3.200,00", status: "Approvato", validUntil: "05/12/2024" },
  { id: "P-043", client: "GreenEnergy S.p.A.", date: "20/10/2024", amount: "€ 15.800,00", status: "In attesa", validUntil: "20/11/2024" },
  { id: "P-042", client: "Farmacia Centrale", date: "10/10/2024", amount: "€ 2.100,00", status: "Scaduto", validUntil: "10/11/2024" },
  { id: "P-041", client: "Rossi Costruzioni", date: "01/10/2024", amount: "€ 9.500,00", status: "Approvato", validUntil: "01/11/2024" },
];

const Quotes = () => {
  const { t } = useLanguage();
  const { toast } = useToast();

  return (
    <div>
      <PageHeader
        title={t("quotes.title")}
        actions={
          <Button className="gap-2"><Plus className="h-4 w-4" /> {t("quotes.new")}</Button>
        }
      />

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
            {mockQuotes.map((q) => (
              <TableRow key={q.id}>
                <TableCell className="font-medium">{q.id}</TableCell>
                <TableCell>{q.client}</TableCell>
                <TableCell>{q.date}</TableCell>
                <TableCell className="text-right font-medium">{q.amount}</TableCell>
                <TableCell><StatusBadge status={q.status} /></TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem><Eye className="h-4 w-4 mr-2" />{t("inv.view")}</DropdownMenuItem>
                      <DropdownMenuItem><Pencil className="h-4 w-4 mr-2" />{t("inv.edit")}</DropdownMenuItem>
                      <DropdownMenuItem><FileDown className="h-4 w-4 mr-2" />{t("inv.export_pdf")}</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toast({ title: t("quotes.convert") })}>
                        <ArrowRightLeft className="h-4 w-4 mr-2" />{t("quotes.convert")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="md:hidden space-y-3">
        {mockQuotes.map((q) => (
          <div key={q.id} className="border border-border rounded-lg bg-card p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-sm">{q.id}</span>
              <StatusBadge status={q.status} />
            </div>
            <p className="text-sm">{q.client}</p>
            <div className="flex items-center justify-between mt-2 text-sm">
              <span className="text-muted-foreground">{q.date}</span>
              <span className="font-semibold">{q.amount}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Quotes;
