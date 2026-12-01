import { useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useTheme } from "next-themes";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";

const Settings = () => {
  const { t, lang, setLang } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState({ email: true, push: false, deadlines: true });

  return (
    <div className="max-w-2xl">
      <PageHeader title={t("set.title")} />

      <Tabs defaultValue="profile">
        <TabsList className="mb-6">
          <TabsTrigger value="profile">{t("set.profile")}</TabsTrigger>
          <TabsTrigger value="preferences">{t("set.preferences")}</TabsTrigger>
          <TabsTrigger value="company">{t("set.company")}</TabsTrigger>
          <TabsTrigger value="security">{t("set.security")}</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="border border-border rounded-lg bg-card p-5 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Nome</label>
              <Input value={user?.name ?? ""} readOnly className="bg-muted/50" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <Input value={user?.email ?? ""} readOnly className="bg-muted/50" />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="preferences">
          <div className="border border-border rounded-lg bg-card p-5 space-y-6">
            {/* Theme */}
            <div>
              <h3 className="text-sm font-semibold mb-3">{t("set.theme")}</h3>
              <div className="flex gap-2">
                {(["light", "dark", "system"] as const).map((th) => (
                  <Button
                    key={th}
                    variant={theme === th ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTheme(th)}
                  >
                    {t(`set.${th}`)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Language */}
            <div>
              <h3 className="text-sm font-semibold mb-3">{t("set.language")}</h3>
              <div className="flex gap-2">
                <Button variant={lang === "it" ? "default" : "outline"} size="sm" onClick={() => setLang("it")}>Italiano</Button>
                <Button variant={lang === "en" ? "default" : "outline"} size="sm" onClick={() => setLang("en")}>English</Button>
              </div>
            </div>

            {/* Notifications */}
            <div>
              <h3 className="text-sm font-semibold mb-3">{t("set.notifications")}</h3>
              <div className="space-y-3">
                {[
                  { key: "email", label: "Email" },
                  { key: "push", label: "Push" },
                  { key: "deadlines", label: "Scadenze" },
                ].map((n) => (
                  <div key={n.key} className="flex items-center justify-between">
                    <span className="text-sm">{n.label}</span>
                    <Switch
                      checked={(notifications as never)[n.key]}
                      onCheckedChange={(v) => setNotifications({ ...notifications, [n.key]: v })}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="company">
          <div className="border border-border rounded-lg bg-card p-5 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Ragione Sociale</label>
              <Input value={typeof user?.company === "string" ? user.company : ""} readOnly className="bg-muted/50" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">P. IVA</label>
              <Input value="IT12345678901" readOnly className="bg-muted/50" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Indirizzo</label>
              <Input value="Via Roma 42, 20121 Milano (MI)" readOnly className="bg-muted/50" />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="security">
          <div className="border border-border rounded-lg bg-card p-5 space-y-4">
            <h3 className="text-sm font-semibold">{t("set.change_password")}</h3>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">{t("set.current_password")}</label>
              <Input type="password" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">{t("set.new_password")}</label>
              <Input type="password" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">{t("set.confirm_password")}</label>
              <Input type="password" />
            </div>
            <Button>{t("set.save")}</Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;
