"use client";

import { money, num } from "@/lib/admin/analytics";

export interface Point { label: string; revenue: number; count: number }

/** رسم بسيط للإيراد اليومي: أعمدة، خط أساس، وقيمة أعلى عمود. */
export default function RevenueChart({ points }: { points: Point[] }) {
  const max = Math.max(...points.map((p) => p.revenue), 0);
  const total = points.reduce((s, p) => s + p.revenue, 0);
  const peak = points.reduce((best, p) => (p.revenue > best.revenue ? p : best), points[0] ?? { revenue: 0, label: "", count: 0 });

  if (total === 0) {
    return (
      <div className="adm-empty">
        <p className="adm-empty__title">لسه مفيش مبيعات في الفترة دي</p>
        <p className="adm-empty__text">أول ما يجي طلب هيظهر هنا، والرسم هيتكوّن لوحده يوم بيوم.</p>
      </div>
    );
  }

  const H = 132;
  const barGap = 4;
  const width = 100 / points.length;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}>
        <span className="adm-kpi__value" style={{ fontSize: 20 }}>{money(total)}</span>
        <span className="adm-sub">أعلى يوم: {peak.label} — {money(peak.revenue)}</span>
      </div>
      <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" width="100%" height={H} role="img" aria-label="الإيراد اليومي لآخر ١٤ يوم">
        <line x1="0" y1={H - 1} x2="100" y2={H - 1} stroke="#E7E5E4" strokeWidth="0.5" />
        <line x1="0" y1={H / 2} x2="100" y2={H / 2} stroke="#F0EFEE" strokeWidth="0.5" strokeDasharray="1 1" />
        {points.map((p, i) => {
          const h = max === 0 ? 0 : Math.max(p.revenue === 0 ? 0 : 2, (p.revenue / max) * (H - 16));
          const x = i * width + barGap / 2;
          const w = Math.max(width - barGap, 1);
          return (
            <rect key={i} x={x} y={H - 1 - h} width={w} height={h} rx="0.6" fill={p.revenue === 0 ? "#F0EFEE" : "#8C4A32"} />
          );
        })}
      </svg>
      <div style={{ display: "flex", marginTop: 8 }}>
        {points.map((p, i) => (
          <span key={i} style={{ flex: 1, textAlign: "center", fontSize: 10, color: "#A8A29E" }}>
            {i % 2 === 0 ? p.label : ""}
          </span>
        ))}
      </div>
      <p className="adm-sub" style={{ marginTop: 8 }}>
        {num(points.reduce((s, p) => s + p.count, 0))} طلب على مدار {num(points.length)} يوم
      </p>
    </div>
  );
}
