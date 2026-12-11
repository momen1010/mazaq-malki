"use client";

export interface BarRow { label: string; value: number; hint?: string }

/** قائمة أعمدة أفقية — بتجاوب على «مين الأكتر» من غير رسوم زايدة. */
export default function BarList({ rows, format, empty }: { rows: BarRow[]; format: (n: number) => string; empty: string }) {
  const max = Math.max(...rows.map((r) => r.value), 0);
  if (rows.length === 0 || max === 0) {
    return <p className="adm-note" style={{ margin: 0 }}>{empty}</p>;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {rows.map((r) => (
        <div key={r.label} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.label}</span>
          <span className="adm-num adm-sub">{format(r.value)}</span>
          <span style={{ gridColumn: "1 / -1", height: 4, background: "#F0EFEE", borderRadius: 2, overflow: "hidden" }}>
            <span style={{ display: "block", height: "100%", width: `${Math.max((r.value / max) * 100, 3)}%`, background: "#8C4A32", borderRadius: 2 }} />
          </span>
        </div>
      ))}
    </div>
  );
}
