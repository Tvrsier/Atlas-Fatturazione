import {
  LayoutDashboard,
  FileText,
  FileCheck,
  FilePlus,
  FolderOpen,
  CalendarDays,
  UserCheck,
  Settings,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavigationItem {
  key: string;
  path: string;
  icon: LucideIcon;
}

const navItems: NavigationItem[] = [
  { key: "nav.dashboard", path: "/dashboard", icon: LayoutDashboard },
  { key: "nav.invoices", path: "/invoices", icon: FileText },
  { key: "nav.proforma", path: "/proforma", icon: FilePlus },
  { key: "nav.quotes", path: "/quotes", icon: FileCheck },
  { key: "nav.documents", path: "/documents", icon: FolderOpen },
  { key: "nav.calendar", path: "/calendar", icon: CalendarDays },
  { key: "nav.delegations", path: "/delegations", icon: UserCheck },
  { key: "nav.settings", path: "/settings", icon: Settings },
];

export const navigation = {
  navItems,
} as const;

export { navItems };
