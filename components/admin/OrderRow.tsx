"use client";
import { money } from "@/lib/data";
import { STATUS_NEXT, normalizeStatus, type AdminOrder } from "@/lib/admin";
import Button from "./Button";
import Card from "./Card";
import StatusChip from "./StatusChip";

const timeOf = (o: AdminOrder) => {
  const d = o.createdAt && typeof o.createdAt.toDate === "function" ? o.createdAt.toDate() : o.clientCreatedAt ? new Date(o.clientCreatedAt) : null;
  return d ? new Intl.DateTimeFormat("ar-EG", { hour: "2-digit", minute: "2-digit" }).format(d) : "—";
};

export default function OrderRow({ order, busy, onAdvance, onOpen }: { order: AdminOrder; busy: boolean; onAdvance: () => void; onOpen: () => void }) {
  const st = normalizeStatus(order.status);
  const next = STATUS_NEXT[st];
  return (
    <Card>
      <div className="ad-order">
        <div className="ad-order__top">
          <StatusChip status={st} />
          <span className="ad-meta">طلب <b className="ad-ltr">{order.number}</b> · {timeOf(order)}</span>
        </div>
        <div>
          <h3 className="ad-h2">{order.name}</h3>
          <p className="ad-small" style={{ margin: 0 }}>{order.fulfill === "delivery" ? `توصيل · ${order.address || "مغاغة"}` : "استلام من الفرن"}</p>
        </div>
        <p className="ad-small ad-order__items" style={{ margin: 0 }}>
          {(order.items ?? []).map((i) => `${i.label} ${Number(i.qty).toLocaleString("ar-EG")}`).join(" · ")}
        </p>
        <div className="ad-order__foot">
          {next ? (
            <Button variant="primary" onClick={onAdvance} disabled={busy}>{busy ? "…" : next.label}</Button>
          ) : <span className="ad-small">تم التسليم</span>}
          <div style={{ textAlign: "left" }}>
            <div className="ad-num">{money(Number(order.total) || 0)}</div>
            <Button variant="ghost" size="sm" onClick={onOpen}>تفاصيل</Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
