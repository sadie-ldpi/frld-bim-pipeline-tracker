import type { ReactNode } from "react";

interface Props {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  height?: number;
  footer?: ReactNode;
}

export function ChartCard({ title, description, children, height = 280, footer }: Props) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
      <div style={{ height }} className="mt-3">
        {children}
      </div>
      {footer}
    </div>
  );
}
