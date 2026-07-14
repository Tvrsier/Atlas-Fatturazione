import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  actions?: ReactNode;
  children?: ReactNode;
}

const PageHeader = ({ title, actions, children }: PageHeaderProps) => (
  <div className="mb-6">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h1 className="text-2xl font-bold text-foreground">{title}</h1>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
    {children && <div className="mt-4">{children}</div>}
  </div>
);

export default PageHeader;
