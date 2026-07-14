import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/i18n/LanguageContext";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { FileText, BarChart3, Shield, Users, FolderOpen, CalendarDays, Globe, ArrowRight, Check, Sun, Moon, Zap, Building2 } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";

const Landing = () => {
  const { isAuthenticated } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const { theme, setTheme } = useTheme();
  const primaryCtaHref = isAuthenticated ? "/dashboard" : "/register";
  const primaryCtaLabel = isAuthenticated ? t("nav.dashboard") : t("land.get_started");
  const topCtaLabel = isAuthenticated ? t("nav.dashboard") : t("login.submit");

  const features = [
    { icon: FileText, key: "land.feat1_title", desc: "land.feat1_desc" },
    { icon: BarChart3, key: "land.feat2_title", desc: "land.feat2_desc" },
    { icon: FolderOpen, key: "land.feat3_title", desc: "land.feat3_desc" },
    { icon: CalendarDays, key: "land.feat4_title", desc: "land.feat4_desc" },
    { icon: Users, key: "land.feat5_title", desc: "land.feat5_desc" },
    { icon: Shield, key: "land.feat6_title", desc: "land.feat6_desc" },
  ];

  const stats = [
    { value: "12.000+", label: t("land.stat1") },
    { value: "2M+", label: t("land.stat2") },
    { value: "99.9%", label: t("land.stat3") },
    { value: "4.8/5", label: t("land.stat4") },
  ];

  const plans = [
    {
      name: t("land.plan1_name"),
      price: "€ 19",
      period: t("land.plan_period"),
      features: ["land.plan1_f1", "land.plan1_f2", "land.plan1_f3", "land.plan1_f4"],
      cta: t("land.plan_cta"),
      highlighted: false,
    },
    {
      name: t("land.plan2_name"),
      price: "€ 49",
      period: t("land.plan_period"),
      features: ["land.plan2_f1", "land.plan2_f2", "land.plan2_f3", "land.plan2_f4", "land.plan2_f5"],
      cta: t("land.plan_cta"),
      highlighted: true,
    },
    {
      name: t("land.plan3_name"),
      price: "€ 99",
      period: t("land.plan_period"),
      features: ["land.plan3_f1", "land.plan3_f2", "land.plan3_f3", "land.plan3_f4", "land.plan3_f5"],
      cta: t("land.plan_cta_contact"),
      highlighted: false,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg gradient-primary flex items-center justify-center">
              <FileText className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold gradient-text">Atlas Fatturazione</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">{t("land.nav_features")}</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">{t("land.nav_pricing")}</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">{t("land.nav_testimonials")}</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost" size="icon"
              onClick={() => setLang(lang === "it" ? "en" : "it")}
            >
              <Globe className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost" size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="sm" className="gap-2">
                  {topCtaLabel} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">{t("login.submit")}</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">{t("land.get_started")}</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 gradient-subtle" />
          <img src={heroBg} alt="" className="w-full h-full object-cover opacity-10 dark:opacity-5 mix-blend-overlay" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
        </div>
        <div className="container mx-auto px-4 pt-20 pb-24 md:pt-28 md:pb-32 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full gradient-subtle border border-primary/20 px-4 py-1.5 text-sm text-primary font-medium mb-6 animate-fade-in">
              <Zap className="h-4 w-4" />
              {t("land.badge")}
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 animate-fade-in">
              <span className="gradient-text">{t("land.hero_title")}</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 animate-fade-in">
              {t("land.hero_subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-in">
              <Link to={primaryCtaHref}>
                <Button size="lg" className="gap-2 px-8 gradient-primary border-0 text-primary-foreground hover:opacity-90">
                  {primaryCtaLabel} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" size="lg" className="px-8">
                  {t("land.hero_cta2")}
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary">{s.value}</div>
                <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t("land.features_title")}</h2>
            <p className="text-muted-foreground text-lg">{t("land.features_subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="group border border-border rounded-xl bg-card p-6 hover:shadow-lg hover:border-primary/20 transition-all duration-300"
              >
                <div className="h-12 w-12 rounded-lg gradient-subtle flex items-center justify-center mb-4 group-hover:gradient-primary group-hover:[&_svg]:text-primary-foreground transition-all duration-300">
                  <f.icon className="h-6 w-6 text-primary transition-colors" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground mb-2">{t(f.key)}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{t(f.desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Atlas Fatturazione */}
      <section className="py-20 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{t("land.why_title")}</h2>
              <p className="text-muted-foreground text-lg mb-8">{t("land.why_subtitle")}</p>
              <div className="space-y-4">
                {["land.why1", "land.why2", "land.why3", "land.why4"].map((key) => (
                  <div key={key} className="flex items-start gap-3">
                    <div className="h-6 w-6 rounded-full bg-success/10 flex items-center justify-center mt-0.5 shrink-0">
                      <Check className="h-3.5 w-3.5 text-success" />
                    </div>
                    <span className="text-foreground">{t(key)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Building2, value: "PMI", label: t("land.audience1") },
                { icon: Users, value: "Studi", label: t("land.audience2") },
                { icon: FileText, value: "P.IVA", label: t("land.audience3") },
                { icon: Shield, value: "SdI", label: t("land.audience4") },
              ].map((item, i) => (
                <div key={i} className="border border-border rounded-xl bg-card p-5 text-center">
                  <item.icon className="h-8 w-8 text-primary mx-auto mb-3" />
                  <div className="text-xl font-bold text-foreground">{item.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t("land.pricing_title")}</h2>
            <p className="text-muted-foreground text-lg">{t("land.pricing_subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {plans.map((plan, i) => (
              <div
                key={i}
                className={`rounded-xl border p-6 flex flex-col ${
                  plan.highlighted
                    ? "border-primary bg-card shadow-lg ring-1 ring-primary/20 relative"
                    : "border-border bg-card"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                    {t("land.popular")}
                  </div>
                )}
                <h3 className="text-lg font-semibold text-card-foreground">{plan.name}</h3>
                <div className="mt-3 mb-5">
                  <span className="text-4xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">/{plan.period}</span>
                </div>
                <div className="space-y-3 flex-1 mb-6">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-success shrink-0" />
                      <span className="text-card-foreground">{t(f)}</span>
                    </div>
                  ))}
                </div>
                <Link to={primaryCtaHref}>
                  <Button
                    variant={plan.highlighted ? "default" : "outline"}
                    className="w-full"
                  >
                    {isAuthenticated ? t("nav.dashboard") : plan.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground text-center mb-14">{t("land.testimonials_title")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-border rounded-xl bg-card p-6">
                <p className="text-sm text-card-foreground italic mb-4">"{t(`land.review${i}`)}"</p>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-card-foreground">{t(`land.reviewer${i}`)}</p>
                    <p className="text-xs text-muted-foreground">{t(`land.reviewer${i}_role`)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-0 gradient-subtle opacity-50" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="gradient-text">{t("land.final_title")}</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">{t("land.final_subtitle")}</p>
          <Link to={primaryCtaHref}>
            <Button size="lg" className="gap-2 px-8 gradient-primary border-0 text-primary-foreground hover:opacity-90">
              {isAuthenticated ? t("nav.dashboard") : t("land.hero_cta")} <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
                <FileText className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-bold gradient-text">Atlas Fatturazione</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 Atlas Fatturazione. {t("land.footer_rights")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
