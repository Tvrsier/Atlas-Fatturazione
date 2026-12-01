import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/i18n/LanguageContext";
import { useTheme } from "next-themes";
import { Menu, Bell, Sun, Moon, ChevronRight, Building2, LogOut, User, ChevronLeft, Settings, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { navItems } from "@/config/navigation";
import { APP_ENV } from "@/lib/env";
import { useToast } from "@/hooks/use-toast";
import { runInvoiceTestSuite } from "@/lib/invoice-test-suite";
const SidebarNav = ({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) => {
  const { t } = useLanguage();
  const location = useLocation();
  return (
    <nav className="flex flex-col gap-1 p-3">
      {navItems.map((item) => {
        const active = location.pathname.startsWith(item.path);
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/50"
            )}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{t(item.key)}</span>}
          </Link>
        );
      })}
    </nav>
  );
};
const Breadcrumbs = () => {
  const location = useLocation();
  const { t } = useLanguage();
  const segments = location.pathname.split("/").filter(Boolean);
  if (segments.length === 0) return null;
  const crumbs = segments.map((seg, i) => {
    const path = "/" + segments.slice(0, i + 1).join("/");
    const key = `nav.${seg}`;
    const label = t(key) !== key ? t(key) : seg.charAt(0).toUpperCase() + seg.slice(1);
    return { label, path };
  });
  return (
    <div className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground">
      {crumbs.map((c, i) => (
        <span key={c.path} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight className="h-3 w-3" />}
          {i === crumbs.length - 1 ? (
            <span className="font-medium text-foreground">{c.label}</span>
          ) : (
            <Link to={c.path} className="hover:text-foreground transition-colors">
              {c.label}
            </Link>
          )}
        </span>
      ))}
    </div>
  );
};
const AuthenticatedLayout = () => {
  const { isAuthenticated, logout, user, token } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isRunningTestSuite, setIsRunningTestSuite] = useState(false);
  const showSendTest = APP_ENV === "local" || APP_ENV === "local-ngrok";
  const handleSendTest = async () => {
    if (isRunningTestSuite) return;

    setIsRunningTestSuite(true);
    try {
      const result = await runInvoiceTestSuite(token ?? undefined);
      const successCount = result.executions.filter((execution) => execution.success).length;
      const failureCount = result.executions.length - successCount;
      toast({
        title: t("common.send_test"),
        description:
          failureCount > 0
            ? `${successCount}/${result.executions.length} fatture inviate con successo, ${failureCount} fallite. invoice_number iniziale ${result.baseInvoiceNumber}`
            : `${result.executions.length} fatture di test inviate con invoice_number iniziale ${result.baseInvoiceNumber}`,
      });
    } catch (error) {
      toast({
        title: t("common.send_test"),
        description: error instanceof Error ? error.message : String(error),
      });
      throw error;
    } finally {
      setIsRunningTestSuite(false);
    }
  };
  useEffect(() => {
    if (!isAuthenticated) navigate("/login");
  }, [isAuthenticated, navigate]);
  if (!isAuthenticated) return null;
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-all duration-200 lg:flex",
          collapsed ? "w-[68px]" : "w-60"
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-sidebar-border px-4">
          {!collapsed && <span className="text-lg font-bold text-primary">Atlas Fatturazione</span>}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto text-sidebar-foreground transition-colors hover:text-foreground"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          <SidebarNav collapsed={collapsed} />
        </div>
      </aside>
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex h-16 items-center gap-2 border-b border-border bg-card px-1 md:px-2 shrink-0">
          <div className="flex min-w-0 flex-1 items-center gap-1">
            {/* Mobile menu */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0 bg-sidebar">
                <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-4">
                  <span className="text-lg font-bold text-primary">Atlas Fatturazione</span>
                </div>
                <SidebarNav collapsed={false} onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>
          </div>
          <div className="ml-auto flex items-center gap-1 md:gap-2">
            {showSendTest && (
              <Button
                variant="ghost"
                size="sm"
                className="hidden gap-2 sm:inline-flex"
                onClick={handleSendTest}
                disabled={isRunningTestSuite}
              >
                <Play className="h-4 w-4" />
                <span>{isRunningTestSuite ? t("common.loading") : t("common.send_test")}</span>
              </Button>
            )}
            {/* Company switcher */}
            <Button variant="ghost" size="sm" className="hidden items-center gap-1.5 px-2 leading-none text-muted-foreground md:inline-flex">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center translate-y-0">
                <Building2 className="h-4 w-4 shrink-0" />
              </span>
              <span className="max-w-[120px] truncate text-xs">{String(user?.companyName ?? user?.company ?? "")}</span>
            </Button>
            {/* Notifications */}
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
            </Button>
            {/* Language */}
            <button
              type="button"
              onClick={() => setLang(lang === "it" ? "en" : "it")}
              title={String(lang).toUpperCase()}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <span className="text-xs font-semibold leading-none">{String(lang).toUpperCase()}</span>
            </button>
            {/* Theme */}
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            {/* User */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-3 py-2">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/settings")}>
                  <Settings className="mr-2 h-4 w-4" />
                  {t("nav.settings")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  {t("common.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-thin">
          <Breadcrumbs />
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default AuthenticatedLayout;