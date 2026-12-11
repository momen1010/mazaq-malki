"use client";

export interface TabItem<T extends string> { key: T; label: string; count?: number }

export default function Tabs<T extends string>({ items, value, onChange, label }: { items: TabItem<T>[]; value: T; onChange: (k: T) => void; label: string }) {
  return (
    <div className="ad-tabs" role="tablist" aria-label={label}>
      {items.map((t) => (
        <button key={t.key} role="tab" aria-selected={value === t.key} onClick={() => onChange(t.key)}
          className={`ad-tab ${value === t.key ? "ad-tab--on" : ""}`.trim()}>
          {t.label}
          {typeof t.count === "number" ? <span className="ad-tab__count">{t.count.toLocaleString("ar-EG")}</span> : null}
        </button>
      ))}
    </div>
  );
}
