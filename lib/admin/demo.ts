import { PRODUCTS } from "@/lib/data";
import type { AdminOrder } from "@/lib/admin";

/**
 * بيانات عرض للتطوير المحلي فقط — بتشتغل لما NEXT_PUBLIC_ADMIN_DEMO=1
 * و NODE_ENV مش production، ومبتتحطش في أي بناء منشور.
 */
function ts(d: Date) {
  return { toDate: () => d, seconds: Math.floor(d.getTime() / 1000) };
}

const NAMES = ["أحمد محمود", "منى عبد الرحمن", "كريم سامي", "سارة فؤاد", "يوسف إبراهيم", "هدى مصطفى", "عمرو حسن", "نور الدين", "إيمان علي", "طارق جمال"];
const PAYS = ["cash", "cash", "cash", "vodafone", "instapay"];
const STATUSES = ["done", "done", "done", "done", "out", "preparing", "new", "new", "cancelled"];

export function demoOrders(now = new Date()): AdminOrder[] {
  const out: AdminOrder[] = [];
  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 46; i++) {
    const dayOffset = Math.floor(i / 3.4);
    const created = new Date(now);
    created.setDate(created.getDate() - dayOffset);
    created.setHours(7 + Math.floor(rnd() * 14), Math.floor(rnd() * 60), 0, 0);
    const itemCount = 1 + Math.floor(rnd() * 3);
    const items = Array.from({ length: itemCount }, () => {
      const p = PRODUCTS[Math.floor(rnd() * PRODUCTS.length)];
      const qty = p.minQty ?? 1 + Math.floor(rnd() * 2);
      return { id: p.id, label: `${p.name} (${p.perPiece ? "بالقطعة" : "الحجم العادي"}) × ${qty}`, qty, unit: p.price };
    });
    const subtotal = items.reduce((s, it) => s + it.unit * it.qty, 0);
    const delivery = rnd() > 0.3 ? 15 : 0;
    out.push({
      id: `demo-${i}`,
      number: `AM-${100000 + i * 137}`,
      name: NAMES[Math.floor(rnd() * NAMES.length)],
      mobile: `010${String(10000000 + Math.floor(rnd() * 89999999)).slice(0, 8)}`,
      fulfill: delivery ? "delivery" : "pickup",
      address: delivery ? "شارع الجمهورية، مغاغة، أمام مسجد النور" : "",
      time: "في أقرب وقت",
      pay: PAYS[Math.floor(rnd() * PAYS.length)],
      items,
      subtotal,
      deliveryFee: delivery,
      total: subtotal + delivery,
      status: dayOffset > 1 ? "done" : STATUSES[Math.floor(rnd() * STATUSES.length)],
      createdAt: ts(created),
      clientCreatedAt: created.toISOString(),
    });
  }
  return out.sort((a, b) => b.clientCreatedAt!.localeCompare(a.clientCreatedAt!));
}
