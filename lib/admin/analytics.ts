import type { AdminOrder } from "@/lib/admin";

export type Range = "today" | "7d" | "30d" | "all";

export const CANCELLED = "cancelled";

export function orderDate(o: AdminOrder): Date | null {
  const c = o.createdAt as unknown as { toDate?: () => Date } | null | undefined;
  if (c && typeof c.toDate === "function") return c.toDate();
  if (o.clientCreatedAt) {
    const d = new Date(o.clientCreatedAt);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
}

export const isCancelled = (o: AdminOrder) => String(o.status ?? "") === CANCELLED;

export function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function inRange(o: AdminOrder, from: Date, to: Date): boolean {
  const d = orderDate(o);
  return !!d && d >= from && d < to;
}

export function revenue(orders: AdminOrder[]): number {
  return orders.reduce((sum, o) => sum + (isCancelled(o) ? 0 : Number(o.total) || 0), 0);
}

export function countPaid(orders: AdminOrder[]): number {
  return orders.filter((o) => !isCancelled(o)).length;
}

export function averageBasket(orders: AdminOrder[]): number {
  const paid = orders.filter((o) => !isCancelled(o));
  if (paid.length === 0) return 0;
  return revenue(paid) / paid.length;
}

export function delta(current: number, previous: number): { pct: number | null; dir: "up" | "down" | "flat" } {
  if (previous === 0) {
    if (current === 0) return { pct: 0, dir: "flat" };
    return { pct: null, dir: "up" };
  }
  const pct = ((current - previous) / previous) * 100;
  return { pct, dir: pct > 0.5 ? "up" : pct < -0.5 ? "down" : "flat" };
}

export interface ItemStat { key: string; label: string; qty: number; revenue: number }

/** الأصناف مجمّعة من سطور الطلبات نفسها، مش من كتالوج منفصل. */
export function itemStats(orders: AdminOrder[]): ItemStat[] {
  const map = new Map<string, ItemStat>();
  for (const o of orders) {
    if (isCancelled(o)) continue;
    for (const it of o.items ?? []) {
      const key = String(it.id ?? it.label ?? "?");
      const qty = Number(it.qty) || 0;
      const money = (Number(it.unit) || 0) * qty;
      const cur = map.get(key) ?? { key, label: String(it.label ?? key), qty: 0, revenue: 0 };
      cur.qty += qty;
      cur.revenue += money;
      map.set(key, cur);
    }
  }
  return [...map.values()];
}

export function topBy(orders: AdminOrder[], by: "qty" | "revenue", limit = 5): ItemStat[] {
  return itemStats(orders)
    .sort((a, b) => (by === "qty" ? b.qty - a.qty : b.revenue - a.revenue))
    .slice(0, limit);
}

export function splitBy(orders: AdminOrder[], key: "pay" | "fulfill"): { key: string; count: number; total: number }[] {
  const map = new Map<string, { key: string; count: number; total: number }>();
  for (const o of orders) {
    if (isCancelled(o)) continue;
    const k = String((o as unknown as Record<string, unknown>)[key] ?? "—");
    const cur = map.get(k) ?? { key: k, count: 0, total: 0 };
    cur.count += 1;
    cur.total += Number(o.total) || 0;
    map.set(k, cur);
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}

/** إيراد كل يوم من آخر n يوم، من الأقدم للأحدث. */
export function dailySeries(orders: AdminOrder[], days: number, now = new Date()): { date: Date; label: string; revenue: number; count: number }[] {
  const today = startOfDay(now);
  const out: { date: Date; label: string; revenue: number; count: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const from = addDays(today, -i);
    const to = addDays(from, 1);
    const rows = orders.filter((o) => inRange(o, from, to));
    out.push({
      date: from,
      label: new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short" }).format(from),
      revenue: revenue(rows),
      count: countPaid(rows),
    });
  }
  return out;
}

/** أكتر ساعات اليوم ازدحامًا، على مدار آخر 30 يوم. */
export function hourHistogram(orders: AdminOrder[]): { hour: number; count: number }[] {
  const counts = new Array(24).fill(0);
  for (const o of orders) {
    const d = orderDate(o);
    if (!d || isCancelled(o)) continue;
    counts[d.getHours()] += 1;
  }
  return counts.map((count, hour) => ({ hour, count }));
}

export function rangeBounds(range: Range, now = new Date()): { from: Date; to: Date } {
  const to = addDays(startOfDay(now), 1);
  if (range === "today") return { from: startOfDay(now), to };
  if (range === "7d") return { from: addDays(startOfDay(now), -6), to };
  if (range === "30d") return { from: addDays(startOfDay(now), -29), to };
  return { from: new Date(0), to };
}

export function filterRange(orders: AdminOrder[], range: Range, now = new Date()): AdminOrder[] {
  const { from, to } = rangeBounds(range, now);
  return orders.filter((o) => inRange(o, from, to));
}

/** أرقام لاتينية بفواصل — أوضح للقراءة السريعة في جداول الأرقام. */
export function money(n: number): string {
  return `${Math.round(n).toLocaleString("en-US")} ج.م`;
}

export function num(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function pct(n: number): string {
  return `${Math.abs(Math.round(n)).toLocaleString("en-US")}%`;
}

export const PAY_LABEL: Record<string, string> = {
  cash: "كاش عند الاستلام",
  vodafone: "فودافون كاش",
  instapay: "إنستا باي",
};

export const FULFILL_LABEL: Record<string, string> = {
  delivery: "توصيل",
  pickup: "استلام من الفرع",
};
