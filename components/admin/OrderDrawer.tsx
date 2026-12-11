"use client";

import { useState } from "react";
import { STATUS_NEXT, normalizeStatus, setOrderStatus, type AdminOrder, type OrderStatus } from "@/lib/admin";
import { FULFILL_LABEL, PAY_LABEL, money, orderDate } from "@/lib/admin/analytics";
import StatusChip from "./StatusChip";
import { IconClose, IconPhone } from "./Icons";

export default function OrderDrawer({ order, onClose, onChanged }: { order: AdminOrder; onClose: () => void; onChanged: (o: AdminOrder) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const status = normalizeStatus(order.status);
  const next = STATUS_NEXT[status];
  const d = orderDate(order);
  const when = d ? new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" }).format(d) : "—";

  async function advance() {
    if (!next) return;
    setBusy(true); setError(null);
    try {
      await setOrderStatus(order.id, next.to);
      onChanged({ ...order, status: next.to });
    } catch (e) {
      setError(String((e as Error)?.message ?? e));
    } finally {
      setBusy(false);
    }
  }

  const wa = `https://wa.me/2${String(order.mobile).replace(/^0/, "")}?text=${encodeURIComponent(`مرحبًا ${order.name}، بخصوص طلبك ${order.number} من المذاق الملكي`)}`;

  return (
    <>
      <div className="adm-scrim" onClick={onClose} aria-hidden="true" />
      <aside className="adm-drawer" role="dialog" aria-modal="true" aria-label={`تفاصيل الطلب ${order.number}`}>
        <div className="adm-drawer__head">
          <span className="adm-mono adm-ltr adm-strong">{order.number}</span>
          <StatusChip status={String(order.status)} />
          <span className="adm-top__spacer" />
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={onClose} aria-label="إغلاق">
            <IconClose />
          </button>
        </div>

        <div className="adm-drawer__body">
          <div>
            <p className="adm-strong" style={{ margin: 0, fontSize: 15 }}>{order.name}</p>
            <p className="adm-sub adm-ltr" style={{ margin: "2px 0 0" }}>{order.mobile}</p>
            <p className="adm-sub" style={{ margin: "2px 0 0" }}>{when}</p>
          </div>

          <div className="adm-dl">
            <div><span className="adm-sub">طريقة الاستلام</span><span>{FULFILL_LABEL[String(order.fulfill)] ?? order.fulfill}</span></div>
            {order.address ? <div><span className="adm-sub">العنوان</span><span style={{ maxWidth: "60%", textAlign: "start" }}>{order.address}</span></div> : null}
            {order.time ? <div><span className="adm-sub">الوقت المطلوب</span><span>{order.time}</span></div> : null}
            <div><span className="adm-sub">الدفع</span><span>{PAY_LABEL[String(order.pay)] ?? order.pay}</span></div>
          </div>

          <div>
            <p className="adm-label" style={{ marginBottom: 6 }}>الأصناف</p>
            <div className="adm-dl">
              {(order.items ?? []).map((it, i) => (
                <div key={i}>
                  <span style={{ fontSize: 12 }}>{it.label}</span>
                  <span className="adm-num adm-sub">{(Number(it.qty) || 0).toLocaleString("en-US")} × {money(Number(it.unit) || 0)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="adm-dl">
            <div><span className="adm-sub">المجموع الفرعي</span><span className="adm-num">{money(Number(order.subtotal) || 0)}</span></div>
            <div><span className="adm-sub">التوصيل</span><span className="adm-num">{money(Number(order.deliveryFee) || 0)}</span></div>
            <div><span className="adm-strong">الإجمالي</span><span className="adm-num adm-strong">{money(Number(order.total) || 0)}</span></div>
          </div>

          {error ? <p className="adm-error">{error}</p> : null}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <a className="adm-btn" href={`tel:${order.mobile}`}><IconPhone size={16} /> اتصال</a>
            <a className="adm-btn" href={wa} target="_blank" rel="noreferrer">واتساب</a>
          </div>

          {next ? (
            <button type="button" className="adm-btn adm-btn--primary adm-btn--block" disabled={busy} onClick={advance}>
              {next.label}
            </button>
          ) : (
            <p className="adm-note" style={{ margin: 0 }}>الطلب مكتمل. لو محتاج ترجّعه لحالة سابقة، ده مش متاح من هنا عشان السجل يفضل دقيق.</p>
          )}
        </div>
      </aside>
    </>
  );
}
