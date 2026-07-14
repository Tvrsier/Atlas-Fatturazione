import { useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Upload, UserCheck, Mail, FileSignature } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const mockDelegations = [
  { id: 1, accountant: "Dott. Luigi Verdi", email: "l.verdi@studio.it", status: "Attiva", since: "01/01/2024" },
  { id: 2, accountant: "Dott.ssa Anna Russo", email: "a.russo@fiscale.it", status: "Attiva", since: "15/03/2023" },
];

const mockRequests = [
  { id: 3, accountant: "Dott. Paolo Conti", email: "p.conti@tax.it", status: "In attesa", date: "10/11/2024" },
];

const Delegations = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [step, setStep] = useState(0);

  const WizardContent = () => (
    <div className="space-y-4 pt-2">
      {step === 0 && (
        <>
          <p className="text-sm text-muted-foreground">Inserisci l'email del commercialista delegato</p>
          <div>
            <label className="text-sm font-medium mb-1.5 block">{t("del.email")}</label>
            <Input type="email" placeholder="commercialista@studio.it" />
          </div>
          <Button className="w-full" onClick={() => setStep(1)}>{t("common.next")}</Button>
        </>
      )}
      {step === 1 && (
        <>
          <p className="text-sm text-muted-foreground">{t("del.generate")}</p>
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            <FileSignature className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">Documento di delega generato</p>
            <Button variant="outline" size="sm" className="mt-3">Scarica PDF</Button>
          </div>
          <Button className="w-full" onClick={() => setStep(2)}>{t("common.next")}</Button>
        </>
      )}
      {step === 2 && (
        <>
          <p className="text-sm text-muted-foreground">{t("del.upload_signed")}</p>
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">Carica il documento firmato</p>
          </div>
          <Button className="w-full" onClick={() => { setStep(0); toast({ title: "Delega inviata" }); }}>
            {t("common.confirm")}
          </Button>
        </>
      )}
      {step > 0 && (
        <Button variant="ghost" className="w-full" onClick={() => setStep(step - 1)}>{t("common.back")}</Button>
      )}
    </div>
  );

  return (
    <div>
      <PageHeader
        title={t("del.title")}
        actions={
          <Dialog onOpenChange={(open) => { if (!open) setStep(0); }}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> {t("del.new")}</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{t("del.new")}</DialogTitle></DialogHeader>
              <WizardContent />
            </DialogContent>
          </Dialog>
        }
      />

      {/* Active */}
      <h2 className="text-base font-semibold mb-3">{t("del.active")}</h2>
      <div className="space-y-3 mb-8">
        {mockDelegations.map((d) => (
          <div key={d.id} className="flex items-center gap-4 border border-border rounded-lg bg-card p-4">
            <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center shrink-0">
              <UserCheck className="h-5 w-5 text-success" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{d.accountant}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" />{d.email}</p>
            </div>
            <div className="text-right shrink-0">
              <StatusBadge status={d.status} />
              <p className="text-xs text-muted-foreground mt-1">Dal {d.since}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Requests */}
      <h2 className="text-base font-semibold mb-3">{t("del.requests")}</h2>
      <div className="space-y-3">
        {mockRequests.map((r) => (
          <div key={r.id} className="flex items-center gap-4 border border-border rounded-lg bg-card p-4">
            <div className="h-10 w-10 rounded-full bg-warning/10 flex items-center justify-center shrink-0">
              <UserCheck className="h-5 w-5 text-warning" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{r.accountant}</p>
              <p className="text-xs text-muted-foreground">{r.email}</p>
            </div>
            <div className="text-right shrink-0">
              <StatusBadge status={r.status} />
              <p className="text-xs text-muted-foreground mt-1">{r.date}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Delegations;
