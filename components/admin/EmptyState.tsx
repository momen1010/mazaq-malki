"use client";
import type { ReactNode } from "react";

export default function EmptyState({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="ad-empty">
      <p className="ad-small" style={{ margin: 0 }}>{title}</p>
      {action ? <div style={{ marginTop: "12px" }}>{action}</div> : null}
    </div>
  );
}
