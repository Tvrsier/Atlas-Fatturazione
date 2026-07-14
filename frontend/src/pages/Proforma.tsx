import { useLanguage } from "@/i18n/LanguageContext";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, MoreHorizontal, Eye, Pencil, FileDown } from "lucide-react";

const mockProforma = [
  { id: "PF-018", client: "Studio Legale Neri", date: "14/11/2024", amount: "€ 2.440,00", status: "Bozza" },
  { id: "PF-017", client: "Consulting Partners", date: "08/11/2024", amount: "€ 5.100,00", status: "Inviata" },
  { id: "PF-016", client: "ArchDesign S.r.l.", date: "01/11/2024", amount: "€ 3.660,00", status: "Inviata" },
  { id: "PF-015", client: "MediaGroup S.p.A.", date: "25/10/2024", amount: "€ 8.200,00", status: "Accettata" },
];

const Proforma = () => {
  const { t } = useLanguage();

  return (
    <div>
      <PageHeader
        title={t("proforma.title")}
        actions={
          <Button className="gap-2"><Plus className="h-4 w-4" /> {t("proforma.new")}</Button>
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
            {mockProforma.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.id}</TableCell>
                <TableCell>{p.client}</TableCell>
                <TableCell>{p.date}</TableCell>
                <TableCell className="text-right font-medium">{p.amount}</TableCell>
                <TableCell><StatusBadge status={p.status} /></TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem><Eye className="h-4 w-4 mr-2" />{t("inv.view")}</DropdownMenuItem>
                      <DropdownMenuItem><Pencil className="h-4 w-4 mr-2" />{t("inv.edit")}</DropdownMenuItem>
                      <DropdownMenuItem><FileDown className="h-4 w-4 mr-2" />{t("inv.export_pdf")}</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="md:hidden space-y-3">
        {mockProforma.map((p) => (
          <div key={p.id} className="border border-border rounded-lg bg-card p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-sm">{p.id}</span>
              <StatusBadge status={p.status} />
            </div>
            <p className="text-sm">{p.client}</p>
            <div className="flex items-center justify-between mt-2 text-sm">
              <span className="text-muted-foreground">{p.date}</span>
              <span className="font-semibold">{p.amount}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Proforma;
