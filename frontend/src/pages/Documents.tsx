import { useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Search, Eye, Download, Trash2, FileText, FolderOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const mockDocs = [
  { id: 1, name: "DVR_2024_Studio_Rossi.pdf", category: "DVR", tags: ["sicurezza"], expires: "15/03/2025", status: "ok" },
  { id: 2, name: "Corso_Antincendio_cert.pdf", category: "Corsi", tags: ["formazione"], expires: "20/01/2025", status: "expiring" },
  { id: 3, name: "Manuale_Qualità_v3.pdf", category: "Manuali", tags: ["qualità"], expires: null, status: "ok" },
  { id: 4, name: "Dichiarazione_Redditi_2023.pdf", category: "Dichiarazioni", tags: ["fiscale"], expires: null, status: "ok" },
  { id: 5, name: "Corso_Privacy_GDPR.pdf", category: "Corsi", tags: ["privacy"], expires: "10/12/2024", status: "expired" },
  { id: 6, name: "Contratto_Locazione.pdf", category: "Altro", tags: ["contratti"], expires: "30/06/2025", status: "ok" },
];

const Documents = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [dragOver, setDragOver] = useState(false);

  const filtered = mockDocs.filter((d) => {
    if (category !== "all" && d.category !== category) return false;
    if (search && !d.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const statusLabel = (s: string) => {
    if (s === "expired") return t("docs.expired");
    if (s === "expiring") return t("docs.expiring");
    return null;
  };

  return (
    <div>
      <PageHeader
        title={t("docs.title")}
        actions={
          <Button className="gap-2" onClick={() => toast({ title: t("docs.upload") })}>
            <Upload className="h-4 w-4" /> {t("docs.upload")}
          </Button>
        }
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t("docs.search")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-[180px] h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("docs.categories")}</SelectItem>
              <SelectItem value="DVR">{t("docs.dvr")}</SelectItem>
              <SelectItem value="Corsi">{t("docs.courses")}</SelectItem>
              <SelectItem value="Manuali">{t("docs.manuals")}</SelectItem>
              <SelectItem value="Dichiarazioni">{t("docs.declarations")}</SelectItem>
              <SelectItem value="Altro">{t("docs.other")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); toast({ title: "File caricato (mock)" }); }}
        className={`border-2 border-dashed rounded-lg p-8 text-center mb-6 transition-colors ${
          dragOver ? "border-primary bg-primary/5" : "border-border"
        }`}
      >
        <FolderOpen className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">{t("docs.drag")}</p>
      </div>

      {/* File list */}
      <div className="space-y-2">
        {filtered.map((doc) => (
          <div key={doc.id} className="flex items-center gap-3 border border-border rounded-lg bg-card p-4">
            <FileText className="h-5 w-5 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{doc.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-muted-foreground">{doc.category}</span>
                {doc.tags.map((tag) => (
                  <span key={tag} className="text-xs bg-muted px-1.5 py-0.5 rounded">{tag}</span>
                ))}
                {doc.expires && <span className="text-xs text-muted-foreground">Scad: {doc.expires}</span>}
                {statusLabel(doc.status) && <StatusBadge status={statusLabel(doc.status)!} />}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-8 w-8"><Download className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Documents;
