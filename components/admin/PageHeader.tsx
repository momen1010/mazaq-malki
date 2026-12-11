import type { ReactNode } from "react";

export default function PageHeader({ title, meta, actions }: { title: string; meta?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="adm-top">
      <span className="adm-top__title">{title}</span>
      {meta ? <span className="adm-top__meta">{meta}</span> : null}
      <span className="adm-top__spacer" />
      {actions}
    </header>
  );
}
