import { useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, CalendarDays, CreditCard, FileText, Receipt } from "lucide-react";

const mockDeadlines = [
  { id: 1, title: "Versamento IVA trimestrale", date: "16/12/2024", type: "IVA", icon: Receipt },
  { id: 2, title: "Pagamento F24 - ritenute", date: "16/12/2024", type: "Pagamento", icon: CreditCard },
  { id: 3, title: "Scadenza DVR Studio Rossi", date: "15/03/2025", type: "Documento", icon: FileText },
  { id: 4, title: "Rinnovo corso antincendio", date: "20/01/2025", type: "Documento", icon: FileText },
  { id: 5, title: "Acconto IRPEF", date: "30/11/2024", type: "Pagamento", icon: CreditCard },
  { id: 6, title: "Dichiarazione IVA annuale", date: "30/04/2025", type: "IVA", icon: Receipt },
];

const CalendarPage = () => {
  const { t } = useLanguage();
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <div>
      <PageHeader
        title={t("cal.title")}
        actions={
          <Dialog>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> {t("cal.new_reminder")}</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("cal.new_reminder")}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Titolo</label>
                  <Input placeholder="Descrizione scadenza..." />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t("cal.type")}</label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder={t("cal.type")} /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="iva">{t("cal.vat")}</SelectItem>
                      <SelectItem value="payment">{t("cal.payment")}</SelectItem>
                      <SelectItem value="document">{t("cal.document")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t("inv.date")}</label>
                  <Input type="date" />
                </div>
                <Button className="w-full">{t("common.confirm")}</Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 border border-border rounded-lg bg-card p-4 flex justify-center">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="pointer-events-auto"
          />
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-base font-semibold mb-4">{t("cal.upcoming")}</h2>
          <div className="space-y-3">
            {mockDeadlines.map((d) => (
              <div key={d.id} className="flex items-center gap-4 border border-border rounded-lg bg-card p-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <d.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{d.title}</p>
                  <p className="text-xs text-muted-foreground">{d.type}</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground shrink-0">
                  <CalendarDays className="h-4 w-4" />
                  {d.date}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;
