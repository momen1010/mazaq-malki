"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAdminData } from "@/components/admin/AdminShell";
import PageHeader from "@/components/admin/PageHeader";
import RevenueChart from "@/components/admin/RevenueChart";
import BarList from "@/components/admin/BarList";
import OrdersTable from "@/components/admin/OrdersTable";
import { IconArrowDown, IconArrowUp } from "@/components/admin/Icons";
import {
  FULFILL_LABEL, PAY_LABEL, addDays, averageBasket, countPaid, dailySeries, delta, filterRange,
  hourHistogram, isCancelled, money, num, orderDate, pct, revenue, splitBy, startOfDay, topBy,
} from "@/lib/admin/analytics";

export default function OverviewPage() {
  const { orders, loading, error } = useAdminData();
  const now = useMemo(() => new Date(), []);

  const m = useMemo(() => {
    const todayFrom = startOfDay(now);
    const todayTo = addDays(todayFrom, 1);
    const yFrom = addDays(todayFrom, -1);

    const today = orders.filter((o) => { const d = orderDate(o); return !!d && d >= todayFrom && d < todayTo; });
    const yesterday = orders.filter((o) => { const d = orderDate(o); return !!d && d >= yFrom && d < todayFrom; });

    const last7 = filterRange(orders, "7d", now);
    const last30 = filterRange(orders, "30d", now);

    return {
      revToday: revenue(today),
      revYesterday: revenue(yesterday),
      ordersToday: countPaid(today),
      ordersYesterday: countPaid(yesterday),
      revDelta: delta(revenue(today), revenue(yesterday)),
      countDelta: delta(countPaid(today), countPaid(yesterday)),
      basket7: averageBasket(last7),
      open: orders.filter((o) => ["new", "preparing", "out"].includes(String(o.status))).length,
      cancelled30: last30.filter(isCancelled).length,
      series: dailySeries(orders, 14, now),
      topQty: topBy(last30, "qty", 5),
      topRev: topBy(last30, "revenue", 5),
      pay: splitBy(last30, "pay"),
      fulfill: splitBy(last30, "fulfill"),
      hours: hourHistogram(last30),
      recent: [...orders].slice(0, 6),
      total30: revenue(last30),
      orders30: countPaid(last30),
    };
  }, [orders, now]);

  const dateLabel = new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long" }).format(now);

  return (
    <>
      <PageHeader
        title="نظرة عامة"
        meta={dateLabel}
        actions={<Link href="/admin/orders" className="adm-btn adm-btn--sm">كل الطلبات</Link>}
      />

      <div className="adm-page">
        {error ? <p className="adm-error">{error}</p> : null}

        {loading ? (
          <div className="adm-panel"><div className="adm-empty"><p className="adm-empty__title">بنجيب الطلبات…</p></div></div>
        ) : orders.length === 0 ? (
          <div className="adm-panel">
            <div className="adm-empty">
              <p className="adm-empty__title">مفيش طلبات لسه</p>
              <p className="adm-empty__text">أول طلب هييجي من الموقع هيظهر هنا فورًا بالأرقام والإيراد. مفيش حاجة ناقصة من ناحيتك.</p>
              <Link href="/admin/products" className="adm-btn adm-btn--sm">راجع المنيو</Link>
            </div>
          </div>
        ) : (
          <>
            <section className="adm-kpis" aria-label="مؤشرات النهاردة">
              <div className="adm-kpi">
                <span className="adm-kpi__label">إيراد النهاردة</span>
                <span className="adm-kpi__value">{money(m.revToday)}</span>
                <span className="adm-kpi__foot">
                  <Delta dir={m.revDelta.dir} pct={m.revDelta.pct} />
                  <span>مقارنة بأمبارح {money(m.revYesterday)}</span>
                </span>
              </div>
              <div className="adm-kpi">
                <span className="adm-kpi__label">طلبات النهاردة</span>
                <span className="adm-kpi__value">{num(m.ordersToday)}</span>
                <span className="adm-kpi__foot">
                  <Delta dir={m.countDelta.dir} pct={m.countDelta.pct} />
                  <span>أمبارح {num(m.ordersYesterday)}</span>
                </span>
              </div>
              <div className="adm-kpi">
                <span className="adm-kpi__label">متوسط الفاتورة</span>
                <span className="adm-kpi__value">{money(m.basket7)}</span>
                <span className="adm-kpi__foot">آخر ٧ أيام — {num(countPaid(filterRange(orders, "7d", now)))} طلب</span>
              </div>
              <div className="adm-kpi">
                <span className="adm-kpi__label">طلبات مفتوحة</span>
                <span className="adm-kpi__value">{num(m.open)}</span>
                <span className="adm-kpi__foot">
                  <span>مستنية تجهيز أو تسليم</span>
                  {m.cancelled30 > 0 ? <span>· {num(m.cancelled30)} ملغي في ٣٠ يوم</span> : null}
                </span>
              </div>
            </section>

            <div className="adm-grid-2">
              <section className="adm-panel">
                <div className="adm-panel__head">
                  <span className="adm-panel__title">الإيراد اليومي</span>
                  <span className="adm-panel__hint">آخر ١٤ يوم</span>
                </div>
                <div className="adm-panel__body">
                  <RevenueChart points={m.series.map((p) => ({ label: p.label, revenue: p.revenue, count: p.count }))} />
                </div>
              </section>

              <section className="adm-panel">
                <div className="adm-panel__head">
                  <span className="adm-panel__title">الأكثر مبيعًا</span>
                  <span className="adm-panel__hint">آخر ٣٠ يوم — بالكمية</span>
                </div>
                <div className="adm-panel__body">
                  <BarList
                    rows={m.topQty.map((t) => ({ label: t.label, value: t.qty }))}
                    format={(n) => `${num(n)} قطعة`}
                    empty="لسه مفيش أصناف اتباعت في الفترة دي."
                  />
                </div>
              </section>
            </div>

            <div className="adm-grid-2">
              <section className="adm-panel">
                <div className="adm-panel__head">
                  <span className="adm-panel__title">أحدث الطلبات</span>
                  <span className="adm-top__spacer" />
                  <Link href="/admin/orders" className="adm-btn adm-btn--ghost adm-btn--sm">الكل</Link>
                </div>
                <OrdersTable rows={m.recent} sort="createdAt" onSort={() => {}} onOpen={(o) => { window.location.href = `/admin/orders?order=${o.number}`; }} empty={null} />
              </section>

              <div className="adm-stack">
                <section className="adm-panel">
                  <div className="adm-panel__head"><span className="adm-panel__title">أعلى إيراد</span><span className="adm-panel__hint">٣٠ يوم</span></div>
                  <div className="adm-panel__body">
                    <BarList rows={m.topRev.map((t) => ({ label: t.label, value: t.revenue }))} format={money} empty="لسه مفيش إيراد مسجّل." />
                  </div>
                </section>

                <section className="adm-panel">
                  <div className="adm-panel__head"><span className="adm-panel__title">توزيع الدفع</span><span className="adm-panel__hint">٣٠ يوم</span></div>
                  <div className="adm-panel__body">
                    <Split rows={m.pay.map((r) => ({ label: PAY_LABEL[r.key] ?? r.key, count: r.count }))} total={m.orders30} />
                  </div>
                </section>

                <section className="adm-panel">
                  <div className="adm-panel__head"><span className="adm-panel__title">توصيل ولا استلام</span><span className="adm-panel__hint">٣٠ يوم</span></div>
                  <div className="adm-panel__body">
                    <Split rows={m.fulfill.map((r) => ({ label: FULFILL_LABEL[r.key] ?? r.key, count: r.count }))} total={m.orders30} />
                  </div>
                </section>
              </div>
            </div>

            <section className="adm-panel">
              <div className="adm-panel__head"><span className="adm-panel__title">ساعات الطلب</span><span className="adm-panel__hint">آخر ٣٠ يوم</span></div>
              <div className="adm-panel__body">
                <Hours data={m.hours} />
              </div>
            </section>
          </>
        )}
      </div>
    </>
  );
}

function Delta({ dir, pct: value }: { dir: "up" | "down" | "flat"; pct: number | null }) {
  if (dir === "flat") return <span className="adm-delta adm-delta--flat">ثابت</span>;
  const Icon = dir === "up" ? IconArrowUp : IconArrowDown;
  return (
    <span className={`adm-delta adm-delta--${dir}`} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
      <Icon size={12} />
      {value === null ? "جديد" : pct(value)}
    </span>
  );
}

function Split({ rows, total }: { rows: { label: string; count: number }[]; total: number }) {
  if (rows.length === 0 || total === 0) return <p className="adm-note" style={{ margin: 0 }}>مفيش بيانات في الفترة دي.</p>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {rows.map((r) => (
        <div key={r.label} style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 8, fontSize: 12 }}>
          <span>{r.label}</span>
          <span className="adm-num adm-sub">{num(r.count)} · {pct((r.count / total) * 100)}</span>
        </div>
      ))}
    </div>
  );
}

function Hours({ data }: { data: { hour: number; count: number }[] }) {
  const max = Math.max(...data.map((d) => d.count), 0);
  if (max === 0) return <p className="adm-note" style={{ margin: 0 }}>مفيش طلبات في آخر ٣٠ يوم.</p>;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(24, minmax(0,1fr))", gap: 3, alignItems: "end" }}>
      {data.map((d) => (
        <div key={d.hour} style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "center" }}>
          <span style={{ width: "100%", height: Math.max((d.count / max) * 48, d.count ? 4 : 1), background: d.count ? "#8C4A32" : "#F0EFEE", borderRadius: 2 }} />
          <span style={{ fontSize: 9, color: "#A8A29E" }}>{d.hour % 3 === 0 ? d.hour : ""}</span>
        </div>
      ))}
    </div>
  );
}
