import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  label?: string;
  className?: string;
}

const statusStyles: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  bozza: "bg-muted text-muted-foreground",
  ready: "bg-warning/10 text-warning",
  issued: "bg-primary/10 text-primary",
  cancelled: "bg-muted text-muted-foreground",
  sent: "bg-primary/10 text-primary",
  inviata: "bg-primary/10 text-primary",
  accepted: "bg-success/10 text-success",
  accettata: "bg-success/10 text-success",
  approved: "bg-success/10 text-success",
  approvato: "bg-success/10 text-success",
  rejected: "bg-destructive/10 text-destructive",
  scartata: "bg-destructive/10 text-destructive",
  pending: "bg-warning/10 text-warning",
  "in attesa": "bg-warning/10 text-warning",
  active: "bg-success/10 text-success",
  attiva: "bg-success/10 text-success",
  expired: "bg-destructive/10 text-destructive",
  scaduto: "bg-destructive/10 text-destructive",
  expiring: "bg-warning/10 text-warning",
  "in scadenza": "bg-warning/10 text-warning",
};

const StatusBadge = ({ status, label, className }: StatusBadgeProps) => (
  <span
    className={cn(
      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
      statusStyles[status.toLowerCase()] || "bg-muted text-muted-foreground",
      className
    )}
  >
    {label ?? status}
  </span>
);

export default StatusBadge;
