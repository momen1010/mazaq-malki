"use client";

import type { ReactNode } from "react";
import type { AdminOrder } from "@/lib/admin";
import { FULFILL_LABEL, PAY_LABEL, money, orderDate } from "@/lib/admin/analytics";
import StatusChip from "./StatusChip";

export type SortKey = "createdAt" | "total";

export default function OrdersTable({
  rows,
  sort,
  onSort,
  onOpen,
  empty,
}: {
  rows: AdminOrder[];
  sort: SortKey;
  onSort: (k: SortKey) => void;
  onOpen: (o: AdminOrder) => void;
  empty: ReactNode;
}) {
  if (rows.length === 0) return <>{empty}</>;

  const time = (o: AdminOrder) => {
    const d = orderDate(o);
    if (!d) return "—";
    const today = new Date().toDateString() === d.toDateString();
    return new Intl.DateTimeFormat("ar-EG", today ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
  };

  return (
    <div className="adm-tablewrap">
      <table className="adm-table">
        <thead>
          <tr>
            <th scope="col">الطلب</th>
            <th scope="col"><button type="button" onClick={() => onSort("createdAt")}>الوقت {sort === "createdAt" ? "▾" : ""}</button></th>
            <th scope="col">العميل</th>
            <th scope="col">النوع</th>
            <th scope="col">الدفع</th>
            <th scope="col"><button type="button" onClick={() => onSort("total")}>الإجمالي {sort === "total" ? "▾" : ""}</button></th>
            <th scope="col">الحالة</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o.id} onClick={() => onOpen(o)} tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") onOpen(o); }}>
              <td className="adm-mono adm-ltr">{o.number}</td>
              <td className="adm-num adm-sub">{time(o)}</td>
              <td>
                <span className="adm-strong" style={{ display: "block" }}>{o.name}</span>
                <span className="adm-sub adm-ltr">{o.mobile}</span>
              </td>
              <td className="adm-sub">{FULFILL_LABEL[String(o.fulfill)] ?? o.fulfill}</td>
              <td className="adm-sub">{PAY_LABEL[String(o.pay)] ?? o.pay}</td>
              <td className="adm-num adm-strong">{money(Number(o.total) || 0)}</td>
              <td><StatusChip status={String(o.status)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
