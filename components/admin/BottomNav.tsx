"use client";

export type AdminTab = "orders" | "today" | "products" | "settings";
const ITEMS: { key: AdminTab; label: string }[] = [
  { key: "orders", label: "الطلبات" },
  { key: "today", label: "النهاردة" },
  { key: "products", label: "المنتجات" },
  { key: "settings", label: "الإعدادات" },
];

export default function BottomNav({ value, onChange }: { value: AdminTab; onChange: (t: AdminTab) => void }) {
  return (
    <nav className="ad-nav" aria-label="أقسام لوحة التحكم">
      <div className="ad-nav__inner">
        {ITEMS.map((i) => (
          <button key={i.key} onClick={() => onChange(i.key)} aria-current={value === i.key ? "page" : undefined}
            className={`ad-nav__btn ${value === i.key ? "ad-nav__btn--on" : ""}`.trim()}>
            <span className="ad-nav__dot" />
            {i.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
