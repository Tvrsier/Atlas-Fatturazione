import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/i18n/LanguageContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      // Mostra un toast con errore
      const message = err && typeof err === 'object' && 'message' in err && typeof (err as { message?: unknown }).message === 'string'
        ? (err as { message?: string }).message
        : (typeof err === 'string' ? err : 'Login failed');
      toast({ title: t("login.error") || 'Login error', description: String(message) });
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    try {
      await login("demo@atlasfatturazione.example", "demo");
      navigate("/dashboard");
    } catch (err) {
      const message = err && typeof err === 'object' && 'message' in err && typeof (err as { message?: unknown }).message === 'string'
        ? (err as { message?: string }).message
        : (typeof err === 'string' ? err : 'Login failed');
      toast({ title: t("login.error") || 'Login error', description: String(message) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-primary mb-4">
            <FileText className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">{t("login.brand")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("login.subtitle")}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-card-foreground mb-5">{t("login.title")}</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">{t("login.email")}</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("login.emailPlaceholder")}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">{t("login.password")}</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("login.passwordPlaceholder")}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox id="remember" />
                <label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">
                  {t("login.remember")}
                </label>
              </div>
              <button type="button" className="text-sm text-primary hover:underline">
                {t("login.forgot")}
              </button>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {t("login.submit")}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t border-border">
            <Button variant="outline" className="w-full" onClick={handleDemo} disabled={loading}>
              {t("login.demo")}
            </Button>
          </div>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            <div>
              {t("login.noAccount")} <button type="button" className="text-primary hover:underline" onClick={() => navigate('/register')}>{t("login.register")}</button>
            </div>
            <div className="mt-2">
              <button type="button" className="text-primary hover:underline" onClick={() => navigate('/register')}>{t("login.start_free")}</button>
              <span className="mx-2 text-muted-foreground">•</span>
              <button type="button" className="text-primary hover:underline" onClick={() => navigate('/register')}>{t("login.trial_30")}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
