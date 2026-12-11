"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CATS, PRODUCTS, money, WHATSAPP_NUMBER } from "@/lib/data";
import {
  OWNER_EMAIL, STATUS_LABEL, STATUS_NEXT, normalizeStatus, saveProductOverride, setOrderStatus,
  signInWithGoogle, signOutAdmin, watchAuth, watchOrders, watchProductOverrides,
  type AdminOrder, type OrderStatus, type ProductOverride,
} from "@/lib/admin";

const ORDER: OrderStatus[] = ["new", "preparing", "out", "done"];
const pill: Record<OrderStatus, string> = {
  new: "bg-[#F6D9CE] text-[#8A3A22]",
  preparing: "bg-cream text-[#6B3A2A]",
  out: "bg-[#D6E4F5] text-[#1F4E79]",
  done: "bg-[#DCE8D2] text-[#3C5A2A]",
};

const nf = (n: number) => n.toLocaleString("ar-EG");
const timeOf = (o: AdminOrder) => {
  const d = o.createdAt && typeof o.createdAt.toDate === "function" ? o.createdAt.toDate() : o.clientCreatedAt ? new Date(o.clientCreatedAt) : null;
  return d ? new Intl.DateTimeFormat("ar-EG", { hour: "2-digit", minute: "2-digit" }).format(d) : "—";
};
const dayOf = (o: AdminOrder) => {
  const d = o.createdAt && typeof o.createdAt.toDate === "function" ? o.createdAt.toDate() : o.clientCreatedAt ? new Date(o.clientCreatedAt) : null;
  return d ? d.toDateString() : "";
};

export default function AdminPage() {
  const [user, setUser] = useState<{ email: string | null } | null | "loading">("loading");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [overrides, setOverrides] = useState<Record<string, ProductOverride>>({});
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"orders" | "today" | "products" | "settings">("orders");
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [open, setOpen] = useState<AdminOrder | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => watchAuth((u) => setUser(u ? { email: u.email } : null)), []);

  const allowed = user && user !== "loading" && user.email?.toLowerCase() === OWNER_EMAIL;

  useEffect(() => {
    if (!allowed) return;
    const stopOrders = watchOrders(setOrders, (e) => setError(String((e as Error)?.message ?? e)));
    const stopProducts = watchProductOverrides(setOverrides, () => {});
    return () => { stopOrders(); stopProducts(); };
  }, [allowed]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length, new: 0, preparing: 0, out: 0, done: 0 };
    orders.forEach((o) => { c[normalizeStatus(o.status)] += 1; });
    return c;
  }, [orders]);

  const shown = useMemo(() => {
    const base = filter === "all" ? orders : orders.filter((o) => normalizeStatus(o.status) === filter);
    return base.filter((o) => !q.trim() || `${o.number} ${o.name} ${o.mobile}`.includes(q.trim()));
  }, [orders, filter, q]);

  const today = useMemo(() => {
    const key = new Date().toDateString();
    const list = orders.filter((o) => dayOf(o) === key);
    const revenue = list.reduce((s, o) => s + (Number(o.total) || 0), 0);
    const items = new Map<string, number>();
    list.forEach((o) => (o.items ?? []).forEach((it) => items.set(it.label, (items.get(it.label) ?? 0) + (Number(it.qty) || 0))));
    const top = [...items.entries()].sort((a, b) => b[1] - a[1])[0];
    const byPay = new Map<string, number>();
    list.forEach((o) => byPay.set(String(o.pay), (byPay.get(String(o.pay)) ?? 0) + 1));
    return { count: list.length, revenue, avg: list.length ? Math.round(revenue / list.length) : 0, top, byPay: [...byPay.entries()] };
  }, [orders]);

  async function advance(o: AdminOrder) {
    const next = STATUS_NEXT[normalizeStatus(o.status)];
    if (!next) return;
    setBusy(o.id);
    try {
      await setOrderStatus(o.id, next.to);
      setOpen((cur) => (cur && cur.id === o.id ? { ...cur, status: next.to } : cur));
    } catch (e) {
      setError(String((e as Error)?.message ?? e));
    } finally {
      setBusy(null);
    }
  }

  if (user === "loading") {
    return <main data-admin className="grid min-h-[60vh] place-items-center"><p className="text-muted">جارٍ التحميل…</p></main>;
  }

  if (!user) {
    return (
      <main data-admin className="mx-auto grid min-h-[70vh] w-[min(440px,100%-32px)] place-items-center">
        <div className="w-full rounded-[22px] border border-line bg-surface p-6 text-center">
          <h1 className="font-display text-3xl text-deep dark:text-sand">لوحة تحكم المذاق الملكي</h1>
          <p className="mt-2 text-sm text-muted">الدخول مخصص لصاحب الفرع فقط.</p>
          <button onClick={() => signInWithGoogle().catch((e) => setError(String(e?.message ?? e)))}
            className="mt-6 min-h-12 w-full rounded-full bg-deep font-bold text-[#FFF3D6]">
            الدخول بحساب Google
          </button>
          {error && <p className="mt-3 text-sm font-semibold text-[#A83226]">{error}</p>}
          <Link href="/" className="mt-4 inline-block text-sm text-muted underline">رجوع للموقع</Link>
        </div>
      </main>
    );
  }

  if (!allowed) {
    return (
      <main data-admin className="mx-auto grid min-h-[70vh] w-[min(440px,100%-32px)] place-items-center">
        <div className="w-full rounded-[22px] border border-line bg-surface p-6 text-center">
          <h1 className="font-display text-2xl text-deep dark:text-sand">الحساب ده مش مسموح له</h1>
          <p className="mt-2 text-sm text-muted">سجّل خروج وادخل بحساب صاحب الفرع.</p>
          <button onClick={() => signOutAdmin()} className="mt-5 min-h-12 w-full rounded-full border-2 border-brown font-bold text-deep dark:text-sand">تسجيل الخروج</button>
        </div>
      </main>
    );
  }

  return (
    <main data-admin className="mx-auto w-[min(1080px,100%-24px)] pb-28 pt-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-deep dark:text-sand">لوحة الطلبات</h1>
          <p className="text-sm text-muted">النهاردة {new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}</p>
        </div>
        <button onClick={() => signOutAdmin()} className="rounded-full border border-line px-4 py-2 text-sm font-semibold">خروج</button>
      </header>

      {error && <p className="mt-3 rounded-xl bg-[#F6D9CE] px-4 py-2 text-sm font-semibold text-[#8A3A22]">{error}</p>}

      {tab === "orders" && (
        <section className="mt-4">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
            {([["all", "الكل"], ...ORDER.map((s) => [s, STATUS_LABEL[s]] as [string, string])] as [string, string][]).map(([k, label]) => (
              <button key={k} onClick={() => setFilter(k as "all" | OrderStatus)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${filter === k ? "bg-deep text-[#FFF3D6]" : "border border-line bg-surface"}`}>
                {label} <span className="opacity-70">{nf(counts[k] ?? 0)}</span>
              </button>
            ))}
          </div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث برقم الطلب أو الاسم أو الموبايل"
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-4 text-sm" />
          <div className="mt-3 space-y-3">
            {shown.length === 0 && <p className="rounded-2xl border border-line bg-surface p-6 text-center text-muted">مفيش طلبات هنا.</p>}
            {shown.map((o) => {
              const st = normalizeStatus(o.status);
              const next = STATUS_NEXT[st];
              return (
                <article key={o.id} className="rounded-[20px] border border-line bg-surface p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${pill[st]}`}>{STATUS_LABEL[st]}</span>
                    <div className="text-sm text-muted">
                      طلب <b dir="ltr" className="text-ink dark:text-sand">{o.number}</b> · {timeOf(o)}
                    </div>
                  </div>
                  <h2 className="mt-2 text-lg font-bold">{o.name}</h2>
                  <p className="text-sm text-muted">{o.fulfill === "delivery" ? `توصيل · ${o.address || "مغاغة"}` : "استلام من الفرن"}</p>
                  <p className="mt-2 line-clamp-2 text-sm">{(o.items ?? []).map((i) => `${i.label} ${nf(Number(i.qty) || 0)}`).join(" · ")}</p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    {next ? (
                      <button disabled={busy === o.id} onClick={() => advance(o)}
                        className="min-h-11 rounded-full bg-deep px-5 font-bold text-[#FFF3D6] disabled:opacity-60">
                        {busy === o.id ? "…" : next.label}
                      </button>
                    ) : <span className="text-sm font-semibold text-muted">تم التسليم</span>}
                    <div className="text-right">
                      <div className="text-lg font-bold">{money(Number(o.total) || 0)}</div>
                      <button onClick={() => setOpen(o)} className="text-xs font-semibold text-deep underline dark:text-sand">تفاصيل</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {tab === "today" && (
        <section className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            ["طلبات النهاردة", nf(today.count)],
            ["الإيراد", money(today.revenue)],
            ["متوسط الطلب", money(today.avg)],
            ["أكثر صنف", today.top ? `${today.top[0]} (${nf(today.top[1])})` : "—"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[20px] border border-line bg-surface p-4">
              <p className="text-sm text-muted">{k}</p>
              <p className="mt-1 font-display text-2xl text-deep dark:text-sand">{v}</p>
            </div>
          ))}
          <div className="rounded-[20px] border border-line bg-surface p-4 sm:col-span-2">
            <p className="text-sm text-muted">طرق الدفع</p>
            <ul className="mt-2 space-y-1">
              {today.byPay.length === 0 && <li className="text-muted">—</li>}
              {today.byPay.map(([k, v]) => (
                <li key={k} className="flex justify-between text-sm"><span>{k === "cash" ? "كاش" : k === "vodafone" ? "فودافون كاش" : k === "instapay" ? "إنستا باي" : k}</span><b>{nf(v)}</b></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {tab === "products" && (
        <section className="mt-4">
          <p className="rounded-xl bg-cream px-4 py-2 text-xs font-semibold text-[#6B3A2A]">
            الأسعار والأسماء بتتحفظ في Firestore. منيو الموقع بيقرا من ملف البيانات نفسه، فالتعديل هنا مسجّل ومحفوظ لكن مش ظاهر للعملاء لحد ما نربطه.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {CATS.map((c) => <span key={c.id} className="rounded-full border border-line px-3 py-1 text-xs font-semibold">{c.name}</span>)}
          </div>
          <div className="mt-3 space-y-2">
            {PRODUCTS.map((p) => {
              const ov = overrides[p.id] ?? {};
              const price = ov.price ?? p.price;
              const available = ov.available ?? true;
              return (
                <div key={p.id} className="flex items-center justify-between gap-3 rounded-[18px] border border-line bg-surface p-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{ov.name ?? p.name}</p>
                    <p className="text-xs text-muted">{CATS.find((c) => c.id === p.cat)?.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input defaultValue={price} inputMode="numeric" aria-label={`سعر ${p.name}`}
                      onBlur={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && v >= 0 && v !== price) saveProductOverride(p.id, { price: v }).catch(() => {}); }}
                      className="w-20 rounded-lg border border-line bg-bg px-2 py-1 text-center" dir="ltr" />
                    <button onClick={() => saveProductOverride(p.id, { available: !available }).catch(() => {})}
                      className={`rounded-full px-3 py-1 text-xs font-bold ${available ? "bg-[#DCE8D2] text-[#3C5A2A]" : "bg-[#F6D9CE] text-[#8A3A22]"}`}>
                      {available ? "متاح" : "مخفي"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {tab === "settings" && (
        <section className="mt-4 space-y-3">
          <div className="rounded-[20px] border border-line bg-surface p-4">
            <p className="text-sm text-muted">الحساب المسجّل</p>
            <p className="mt-1 font-semibold" dir="ltr">{user.email}</p>
          </div>
          <div className="rounded-[20px] border border-line bg-surface p-4 text-sm">
            <p className="text-muted">إجمالي الطلبات المحمّلة</p>
            <p className="mt-1 font-bold">{nf(orders.length)}</p>
          </div>
          <button onClick={() => signOutAdmin()} className="min-h-12 w-full rounded-full border-2 border-brown font-bold text-deep dark:text-sand">تسجيل الخروج</button>
        </section>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/40 sm:items-center sm:justify-center" role="dialog" aria-modal="true">
          <div className="max-h-[88vh] w-full overflow-y-auto rounded-t-[24px] bg-bg p-5 sm:max-w-lg sm:rounded-[24px]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl">تفاصيل الطلب</h2>
              <button onClick={() => setOpen(null)} className="rounded-full border border-line px-3 py-1 text-sm">إغلاق</button>
            </div>
            <p className="mt-2 text-sm text-muted">طلب <b dir="ltr">{open.number}</b> · {timeOf(open)}</p>
            <div className="mt-3 rounded-2xl border border-line bg-surface p-3">
              <p className="font-bold">{open.name}</p>
              <a href={`tel:${open.mobile}`} dir="ltr" className="mt-1 block text-deep underline dark:text-sand">{open.mobile}</a>
              <p className="mt-1 text-sm text-muted">{open.fulfill === "delivery" ? open.address : "استلام من الفرن"}</p>
            </div>
            <ul className="mt-3 space-y-1 text-sm">
              {(open.items ?? []).map((i, idx) => (
                <li key={idx} className="flex justify-between gap-2"><span>{i.label}</span><b>{money((Number(i.unit) || 0) * (Number(i.qty) || 0))}</b></li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt>المجموع الفرعي</dt><dd>{money(Number(open.subtotal) || 0)}</dd></div>
              <div className="flex justify-between"><dt>التوصيل</dt><dd>{money(Number(open.deliveryFee) || 0)}</dd></div>
              <div className="flex justify-between text-lg font-bold"><dt>الإجمالي</dt><dd>{money(Number(open.total) || 0)}</dd></div>
              <div className="flex justify-between text-muted"><dt>الدفع</dt><dd>{open.pay === "cash" ? "كاش عند الاستلام" : open.pay === "vodafone" ? "فودافون كاش" : "إنستا باي"}</dd></div>
            </dl>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <a href={`tel:${open.mobile}`} className="grid min-h-12 place-items-center rounded-full bg-deep font-bold text-[#FFF3D6]">اتصل بالعميل</a>
              <a target="_blank" rel="noreferrer"
                href={`https://wa.me/2${open.mobile.replace(/^0/, "")}?text=${encodeURIComponent(`مرحبًا ${open.name}، بخصوص طلبك ${open.number} من المذاق الملكي`)}`}
                className="grid min-h-12 place-items-center rounded-full bg-[#4C6B2F] font-bold text-white">واتساب</a>
            </div>
            {STATUS_NEXT[normalizeStatus(open.status)] && (
              <button onClick={() => advance(open)} className="mt-2 min-h-12 w-full rounded-full border-2 border-brown font-bold">
                {STATUS_NEXT[normalizeStatus(open.status)]!.label}
              </button>
            )}
          </div>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex w-[min(1080px,100%-16px)] items-stretch justify-between">
          {([["orders", "الطلبات"], ["today", "النهاردة"], ["products", "المنتجات"], ["settings", "الإعدادات"]] as const).map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)}
              className={`flex-1 py-3 text-center text-xs font-bold ${tab === k ? "text-deep dark:text-sand" : "text-muted"}`}>
              <span className={`mx-auto mb-1 block h-1.5 w-1.5 rounded-full ${tab === k ? "bg-deep" : "bg-transparent"}`} />
              {label}
            </button>
          ))}
        </div>
      </nav>
      <p className="sr-only">رقم واتساب الفرع {WHATSAPP_NUMBER}</p>
    </main>
  );
}
