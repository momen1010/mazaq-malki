"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAdminData } from "@/components/admin/AdminShell";
import PageHeader from "@/components/admin/PageHeader";
import OrdersTable, { type SortKey } from "@/components/admin/OrdersTable";
import OrderDrawer from "@/components/admin/OrderDrawer";
import { IconSearch } from "@/components/admin/Icons";
import { PAY_LABEL, filterRange, money, num, orderDate, revenue, type Range } from "@/lib/admin/analytics";
import type { AdminOrder } from "@/lib/admin";

const STATUS_FILTERS = [
  { key: "all", label: "الكل" },
  { key: "new", label: "جديد" },
  { key: "preparing", label: "قيد التجهيز" },
  { key: "out", label: "في الطريق" },
  { key: "done", label: "تم" },
] as const;

const RANGES: { key: Range; label: string }[] = [
  { key: "today", label: "النهاردة" },
  { key: "7d", label: "٧ أيام" },
  { key: "30d", label: "٣٠ يوم" },
  { key: "all", label: "الكل" },
];

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="adm-page"><p className="adm-note">بنجهّز الطلبات…</p></div>}>
      <OrdersView />
    </Suspense>
  );
}

function OrdersView() {
  const { orders, loading, error } = useAdminData();
  const params = useSearchParams();
  const focus = params.get("order");

  const [status, setStatus] = useState<string>("all");
  const [range, setRange] = useState<Range>("7d");
  const [pay, setPay] = useState<string>("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("createdAt");
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = useMemo(() => {
    let list = filterRange(orders, range);
    if (status !== "all") list = list.filter((o) => String(o.status) === status);
    if (pay !== "all") list = list.filter((o) => String(o.pay) === pay);
    const needle = q.trim();
    if (needle) list = list.filter((o) => `${o.number} ${o.name} ${o.mobile}`.includes(needle));
    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sort === "total") return (Number(b.total) || 0) - (Number(a.total) || 0);
      const da = orderDate(a)?.getTime() ?? 0;
      const db = orderDate(b)?.getTime() ?? 0;
      return db - da;
    });
    return sorted;
  }, [orders, range, status, pay, q, sort]);

  const open = useMemo(() => {
    if (openId) return orders.find((o) => o.id === openId) ?? null;
    if (focus) return orders.find((o) => o.number === focus) ?? null;
    return null;
  }, [openId, focus, orders]);

  const totalShown = revenue(rows);

  return (
    <>
      <PageHeader title="الطلبات" meta={loading ? "بنجيب البيانات…" : `${num(rows.length)} طلب · ${money(totalShown)}`} />

      <div className="adm-page">
        {error ? <p className="adm-error">{error}</p> : null}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <div className="adm-seg" role="group" aria-label="تصفية بالحالة">
            {STATUS_FILTERS.map((f) => (
              <button key={f.key} type="button" className="adm-seg__btn" aria-pressed={status === f.key} onClick={() => setStatus(f.key)}>{f.label}</button>
            ))}
          </div>
          <div className="adm-seg" role="group" aria-label="تصفية بالمدة">
            {RANGES.map((r) => (
              <button key={r.key} type="button" className="adm-seg__btn" aria-pressed={range === r.key} onClick={() => setRange(r.key)}>{r.label}</button>
            ))}
          </div>
          <select className="adm-select" aria-label="طريقة الدفع" value={pay} onChange={(e) => setPay(e.target.value)}>
            <option value="all">كل طرق الدفع</option>
            {Object.entries(PAY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <label style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
            <span style={{ position: "absolute", insetInlineStart: 8, color: "#A8A29E", display: "inline-flex" }}><IconSearch size={15} /></span>
            <input className="adm-input" style={{ paddingInlineStart: 30, width: 220 }} placeholder="رقم الطلب أو الاسم أو الموبايل" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث في الطلبات" />
          </label>
        </div>

        <section className="adm-panel">
          {loading ? (
            <div className="adm-empty"><p className="adm-empty__title">بنجيب الطلبات…</p></div>
          ) : (
            <OrdersTable
              rows={rows}
              sort={sort}
              onSort={setSort}
              onOpen={(o) => setOpenId(o.id)}
              empty={
                <div className="adm-empty">
                  <p className="adm-empty__title">مفيش طلبات مطابقة</p>
                  <p className="adm-empty__text">جرّب توسّع المدة أو تشيل الفلاتر. لو لسه مفيش، يبقى مفيش طلبات فعلًا في الفترة دي.</p>
                  <button type="button" className="adm-btn adm-btn--sm" onClick={() => { setStatus("all"); setPay("all"); setQ(""); setRange("all"); }}>إظهار كل الطلبات</button>
                </div>
              }
            />
          )}
        </section>
      </div>

      {open ? (
        <OrderDrawer
          order={open as AdminOrder}
          onClose={() => setOpenId(null)}
          onChanged={(o) => { setOpenId(null); setStatus(String(o.status)); }}
        />
      ) : null}
    </>
  );
}
