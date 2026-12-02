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
    <div className="rounded-md border border-rule bg-white p-4">
      <h3 className="font-serif text-lg font-bold leading-snug text-ink">{title}</h3>
      {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
      <div style={{ height }} className="mt-3">
        {children}
      </div>
      {footer}
    </div>
  );
}
