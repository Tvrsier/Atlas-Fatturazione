import { useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import KPICard from "@/components/KPICard";
import PageHeader from "@/components/PageHeader";
import {
  Euro, TrendingUp, TrendingDown, CreditCard, Receipt, Wallet,
  FileText, Clock, AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

const monthlyData = [
  { month: "Gen", attivo: 12400, passivo: 8200 },
  { month: "Feb", attivo: 15200, passivo: 9100 },
  { month: "Mar", attivo: 18300, passivo: 7800 },
  { month: "Apr", attivo: 14100, passivo: 10200 },
  { month: "Mag", attivo: 21000, passivo: 11500 },
  { month: "Giu", attivo: 19500, passivo: 9800 },
  { month: "Lug", attivo: 16700, passivo: 8600 },
  { month: "Ago", attivo: 8900, passivo: 5200 },
  { month: "Set", attivo: 22100, passivo: 12300 },
  { month: "Ott", attivo: 24500, passivo: 13100 },
  { month: "Nov", attivo: 20800, passivo: 11800 },
  { month: "Dic", attivo: 26200, passivo: 14500 },
];

const quarterlyData = [
  { month: "Q1", attivo: 45900, passivo: 25100 },
  { month: "Q2", attivo: 54600, passivo: 31500 },
  { month: "Q3", attivo: 47700, passivo: 26100 },
  { month: "Q4", attivo: 71500, passivo: 39400 },
];

const recentActivities = [
  { id: 1, text: "Fattura #2024-087 inviata a TechSolutions S.r.l.", time: "2 ore fa", icon: FileText },
  { id: 2, text: "Pagamento ricevuto da MediaGroup S.p.A.", time: "5 ore fa", icon: Euro },
  { id: 3, text: "Preventivo #P-041 approvato da Studio Bianchi", time: "1 giorno fa", icon: TrendingUp },
  { id: 4, text: "Scadenza IVA trimestrale - promemoria", time: "2 giorni fa", icon: Clock },
];

const todos = [
  { id: 1, text: "3 fatture in bozza da completare", urgent: true },
  { id: 2, text: "Scadenza F24 - 16 del mese", urgent: true },
  { id: 3, text: "DVR in scadenza tra 15 giorni", urgent: false },
  { id: 4, text: "2 preventivi in attesa di risposta", urgent: false },
];

const Dashboard = () => {
  const { t } = useLanguage();
  const [chartMode, setChartMode] = useState<"monthly" | "quarterly">("monthly");

  return (
    <div>
      <PageHeader title={t("nav.dashboard")} />

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <KPICard title={t("dash.revenue")} value="€ 219.700" trend={12.5} trendLabel={t("dash.vs_prev")} icon={<Euro className="h-5 w-5" />} />
        <KPICard title={t("dash.active")} value="€ 186.200" trend={8.3} trendLabel={t("dash.vs_prev")} icon={<TrendingUp className="h-5 w-5" />} />
        <KPICard title={t("dash.passive")} value="€ 122.100" trend={-3.1} trendLabel={t("dash.vs_prev")} icon={<TrendingDown className="h-5 w-5" />} />
        <KPICard title={t("dash.vat_credit")} value="€ 18.420" icon={<CreditCard className="h-5 w-5" />} />
        <KPICard title={t("dash.vat_debit")} value="€ 24.860" icon={<Receipt className="h-5 w-5" />} />
        <KPICard title={t("dash.vat_balance")} value="- € 6.440" trend={-15.2} trendLabel={t("dash.vs_prev")} icon={<Wallet className="h-5 w-5" />} />
      </div>

      {/* Chart */}
      <div className="border border-border rounded-lg bg-card p-5 mb-6 animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-card-foreground">{t("dash.trend")}</h2>
          <div className="flex gap-1">
            <Button
              variant={chartMode === "monthly" ? "default" : "ghost"}
              size="sm"
              onClick={() => setChartMode("monthly")}
            >{t("dash.monthly")}</Button>
            <Button
              variant={chartMode === "quarterly" ? "default" : "ghost"}
              size="sm"
              onClick={() => setChartMode("quarterly")}
            >{t("dash.quarterly")}</Button>
          </div>
        </div>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartMode === "monthly" ? monthlyData : quarterlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  color: "hsl(var(--card-foreground))",
                }}
              />
              <Legend />
              <Bar dataKey="attivo" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Attivo" />
              <Bar dataKey="passivo" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} name="Passivo" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent + Todos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-border rounded-lg bg-card p-5 animate-fade-in">
          <h2 className="text-base font-semibold text-card-foreground mb-4">{t("dash.recent")}</h2>
          <div className="space-y-3">
            {recentActivities.map((a) => (
              <div key={a.id} className="flex items-start gap-3 text-sm">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <a.icon className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-card-foreground">{a.text}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-border rounded-lg bg-card p-5 animate-fade-in">
          <h2 className="text-base font-semibold text-card-foreground mb-4">{t("dash.todo")}</h2>
          <div className="space-y-3">
            {todos.map((item) => (
              <div key={item.id} className="flex items-center gap-3 text-sm">
                <AlertCircle className={`h-4 w-4 shrink-0 ${item.urgent ? "text-destructive" : "text-warning"}`} />
                <span className="text-card-foreground">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
