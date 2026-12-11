"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CATS, PRODUCTS, money } from "@/lib/data";
import {
  OWNER_EMAIL, STATUS_LABEL, STATUS_NEXT, createOwnerAccount, normalizeStatus, refreshVerification,
  resendVerification, saveProductOverride, sendResetLink, setOrderStatus, signInWithEmail, signInWithGoogle,
  signOutAdmin, watchAuth, watchOrders, watchProductOverrides,
  type AdminOrder, type OrderStatus, type ProductOverride,
} from "@/lib/admin";
import AdminHeader from "@/components/admin/AdminHeader";
import BottomNav, { type AdminTab } from "@/components/admin/BottomNav";
import Button, { ButtonLink } from "@/components/admin/Button";
import Card from "@/components/admin/Card";
import EmptyState from "@/components/admin/EmptyState";
import { Field, Input, NumberInput } from "@/components/admin/Field";
import OrderRow from "@/components/admin/OrderRow";
import Sheet from "@/components/admin/Sheet";
import StatTile from "@/components/admin/StatTile";
import Tabs from "@/components/admin/Tabs";

const ORDER: OrderStatus[] = ["new", "preparing", "out", "done"];
const nf = (n: number) => n.toLocaleString("ar-EG");
const dateOf = (o: AdminOrder) => {
  const d = o.createdAt && typeof o.createdAt.toDate === "function" ? o.createdAt.toDate() : o.clientCreatedAt ? new Date(o.clientCreatedAt) : null;
  return d ? d.toDateString() : "";
};
const timeOf = (o: AdminOrder) => {
  const d = o.createdAt && typeof o.createdAt.toDate === "function" ? o.createdAt.toDate() : o.clientCreatedAt ? new Date(o.clientCreatedAt) : null;
  return d ? new Intl.DateTimeFormat("ar-EG", { hour: "2-digit", minute: "2-digit" }).format(d) : "—";
};

export default function AdminPage() {
  const [user, setUser] = useState<{ email: string | null; verified: boolean } | null | "loading">("loading");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [overrides, setOverrides] = useState<Record<string, ProductOverride>>({});
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<AdminTab>("orders");
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [open, setOpen] = useState<AdminOrder | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const [mode, setMode] = useState<"google" | "email">("google");
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [sending, setSending] = useState<string | null>(null);

  useEffect(() => watchAuth((u) => setUser(u ? { email: u.email, verified: !!u.emailVerified } : null)), []);
  const allowed = !!user && user !== "loading" && user.email?.toLowerCase() === OWNER_EMAIL;
  const verified = !!user && user !== "loading" && user.verified;

  useEffect(() => {
    if (!allowed || !verified) return;
    const stopOrders = watchOrders(setOrders, (e) => setError(String((e as Error)?.message ?? e)));
    const stopProducts = watchProductOverrides(setOverrides, () => {});
    return () => { stopOrders(); stopProducts(); };
  }, [allowed, verified]);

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
    const list = orders.filter((o) => dateOf(o) === key);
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
    return <main data-admin className="ad-shell"><p className="ad-small">جارٍ التحميل…</p></main>;
  }

  const signInBox = (
    <main data-admin className="ad-shell" style={{ display: "grid", placeItems: "center", minHeight: "70vh" }}>
      <Card>
        <h1 className="ad-h1">لوحة تحكم المذاق الملكي</h1>
        <p className="ad-small" style={{ marginTop: "8px" }}>الدخول مخصص لصاحب الفرع فقط.</p>

        <div className="ad-tabs" style={{ marginTop: "14px" }}>
          <button type="button" className={`ad-tab${mode === "google" ? " ad-tab--on" : ""}`} aria-pressed={mode === "google"} onClick={() => { setMode("google"); setNotice(null); }}>Google</button>
          <button type="button" className={`ad-tab${mode === "email" ? " ad-tab--on" : ""}`} aria-pressed={mode === "email"} onClick={() => { setMode("email"); setNotice(null); }}>إيميل وباسورد</button>
        </div>

        {mode === "google" ? (
          <div style={{ marginTop: "16px" }}>
            <Button block onClick={() => signInWithGoogle().catch((e) => setError(String(e?.message ?? e)))}>الدخول بحساب Google</Button>
          </div>
        ) : (
          <div style={{ marginTop: "16px", display: "grid", gap: "10px" }}>
            <Field label="الإيميل"><Input type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
            <Field label="الباسورد"><Input type="password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></Field>
            <Button block disabled={sending === "in"}
              onClick={async () => {
                setError(null); setNotice(null); setSending("in");
                try { await signInWithEmail(email, password); }
                catch (e) { setError(String((e as Error)?.message ?? e)); }
                finally { setSending(null); }
              }}>دخول</Button>
            <Button variant="secondary" block disabled={sending === "new"}
              onClick={async () => {
                setError(null); setNotice(null); setSending("new");
                try {
                  if (email.trim().toLowerCase() !== OWNER_EMAIL) throw new Error("الإيميل ده مش إيميل صاحب الفرع.");
                  await createOwnerAccount(email, password);
                  setNotice("اتعمل الحساب وبعتنا رسالة تأكيد على إيميلك. افتح الرسالة واضغط اللينك، وبعدها ارجع هنا.");
                } catch (e) { setError(String((e as Error)?.message ?? e)); }
                finally { setSending(null); }
              }}>أول مرة: إنشاء الحساب</Button>
            <Button variant="ghost" block disabled={sending === "reset"}
              onClick={async () => {
                setError(null); setNotice(null); setSending("reset");
                try { await sendResetLink(email); setNotice("بعتنا لينك تغيير الباسورد على إيميلك."); }
                catch (e) { setError(String((e as Error)?.message ?? e)); }
                finally { setSending(null); }
              }}>نسيت الباسورد؟</Button>
          </div>
        )}

        {notice ? <p className="ad-small" style={{ marginTop: "12px", fontWeight: 700 }}>{notice}</p> : null}
        {error ? <p className="ad-error" style={{ marginTop: "12px" }}>{error}</p> : null}
        <p className="ad-meta" style={{ marginTop: "12px" }}><Link href="/">رجوع للموقع</Link></p>
      </Card>
    </main>
  );

  if (!user) {
    return signInBox;
  }

  if (!allowed) {
    return (
      <main data-admin className="ad-shell" style={{ display: "grid", placeItems: "center", minHeight: "70vh" }}>
        <Card>
          <h1 className="ad-h2">الحساب ده مش مسموح له</h1>
          <p className="ad-small" style={{ marginTop: "8px" }}>سجّل خروج وادخل بحساب صاحب الفرع.</p>
          <div style={{ marginTop: "16px" }}><Button variant="secondary" block onClick={() => signOutAdmin()}>تسجيل الخروج</Button></div>
        </Card>
      </main>
    );
  }

  if (!verified) {
    return (
      <main data-admin className="ad-shell" style={{ display: "grid", placeItems: "center", minHeight: "70vh" }}>
        <Card>
          <h1 className="ad-h2">اتأكد من إيميلك الأول</h1>
          <p className="ad-small" style={{ marginTop: "8px" }}>
            بعتنا رسالة تأكيد على <b className="ad-ltr">{user.email}</b>. افتح الرسالة واضغط اللينك، وبعدها اضغط «تحققت».
          </p>
          <p className="ad-meta" style={{ marginTop: "8px" }}>لو ملقيتش الرسالة، بص في الـ Spam أو ابعت تاني.</p>
          <div style={{ marginTop: "16px", display: "grid", gap: "8px" }}>
            <Button block disabled={sending === "check"}
              onClick={async () => {
                setError(null); setSending("check");
                try {
                  const st = await refreshVerification();
                  setUser(st.email ? { email: st.email, verified: st.verified } : null);
                  if (!st.verified) setNotice("لسه مش متأكد. افتح اللينك اللي في الرسالة وبعدها جرّب تاني.");
                } catch (e) { setError(String((e as Error)?.message ?? e)); }
                finally { setSending(null); }
              }}>تحققت — حدّث الحالة</Button>
            <Button variant="secondary" block disabled={sending === "resend"}
              onClick={async () => {
                setError(null); setSending("resend");
                try { await resendVerification(); setNotice("بعتنا رسالة تأكيد تانية."); }
                catch (e) { setError(String((e as Error)?.message ?? e)); }
                finally { setSending(null); }
              }}>ابعت رسالة التأكيد تاني</Button>
            <Button variant="ghost" block onClick={() => signOutAdmin()}>تسجيل الخروج</Button>
          </div>
          {notice ? <p className="ad-small" style={{ marginTop: "12px", fontWeight: 700 }}>{notice}</p> : null}
          {error ? <p className="ad-error" style={{ marginTop: "12px" }}>{error}</p> : null}
        </Card>
      </main>
    );
  }

  return (
    <main data-admin className="ad-shell">
      <AdminHeader title="لوحة الطلبات" subtitle={`النهاردة ${new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}`} onSignOut={() => signOutAdmin()} />
      {error ? <p className="ad-error" style={{ marginBottom: "12px" }}>{error}</p> : null}

      {tab === "orders" && (
        <section className="ad-stack">
          <Tabs label="حالة الطلبات" value={filter} onChange={setFilter}
            items={[{ key: "all" as const, label: "الكل", count: counts.all }, ...ORDER.map((s) => ({ key: s, label: STATUS_LABEL[s], count: counts[s] }))]} />
          <Field label="بحث"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="رقم الطلب أو الاسم أو الموبايل" /></Field>
          {shown.length === 0
            ? <EmptyState title="مفيش طلبات هنا." />
            : shown.map((o) => (
              <OrderRow key={o.id} order={o} busy={busy === o.id} onAdvance={() => advance(o)} onOpen={() => setOpen(o)} />
            ))}
        </section>
      )}

      {tab === "today" && (
        <section className="ad-grid-2">
          <StatTile label="طلبات النهاردة" value={nf(today.count)} />
          <StatTile label="الإيراد" value={money(today.revenue)} />
          <StatTile label="متوسط الطلب" value={money(today.avg)} />
          <StatTile label="أكثر صنف" value={today.top ? today.top[0] : "—"} hint={today.top ? `${nf(today.top[1])} قطعة` : undefined} />
          <div style={{ gridColumn: "1 / -1" }}>
            <Card>
              <p className="ad-meta" style={{ marginTop: 0 }}>طرق الدفع</p>
              {today.byPay.length === 0 ? <p className="ad-small" style={{ margin: 0 }}>—</p> : (
                <div className="ad-dl">
                  {today.byPay.map(([k, v]) => (
                    <div key={k}><span className="ad-small">{k === "cash" ? "كاش" : k === "vodafone" ? "فودافون كاش" : k === "instapay" ? "إنستا باي" : k}</span><b className="ad-num">{nf(v)}</b></div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </section>
      )}

      {tab === "products" && (
        <section className="ad-stack">
          <p className="ad-note">الأسعار والأسماء والتوفر بيتحفظوا في Firestore، ومنيو الموقع بيقرا منهم على طول. أي تعديل هنا هيظهر للعميل بعد لحظة.</p>
          <div className="ad-tabs">{CATS.map((c) => <span key={c.id} className="ad-tab" aria-hidden="true">{c.name}</span>)}</div>
          {PRODUCTS.map((p) => {
            const ov = overrides[p.id] ?? {};
            const price = ov.price ?? p.price;
            const available = ov.available ?? true;
            return (
              <Card key={p.id}>
                <div className="ad-head">
                  <div style={{ minWidth: 0 }}>
                    <p className="ad-h2" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ov.name ?? p.name}</p>
                    <p className="ad-meta" style={{ margin: 0 }}>{CATS.find((c) => c.id === p.cat)?.name}</p>
                  </div>
                  <div className="ad-row-inline">
                    <NumberInput defaultValue={price} aria-label={`سعر ${p.name}`} style={{ width: "76px" }}
                      onBlur={(e) => { const val = Number(e.target.value); if (Number.isFinite(val) && val >= 0 && val !== price) saveProductOverride(p.id, { price: val }).catch(() => {}); }} />
                    <Button size="sm" variant={available ? "secondary" : "danger"} onClick={() => saveProductOverride(p.id, { available: !available }).catch(() => {})}>
                      {available ? "متاح" : "مخفي"}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </section>
      )}

      {tab === "settings" && (
        <section className="ad-stack">
          <Card>
            <p className="ad-meta" style={{ marginTop: 0 }}>الحساب المسجّل</p>
            <p className="ad-body ad-ltr" style={{ margin: 0, fontWeight: 700 }}>{user.email}</p>
          </Card>
          <StatTile label="إجمالي الطلبات المحمّلة" value={nf(orders.length)} />
          <Button variant="secondary" block onClick={() => signOutAdmin()}>تسجيل الخروج</Button>
        </section>
      )}

      {open && (
        <Sheet title="تفاصيل الطلب" onClose={() => setOpen(null)}>
          <p className="ad-meta" style={{ marginTop: 0 }}>طلب <b className="ad-ltr">{open.number}</b> · {timeOf(open)}</p>
          <Card>
            <p className="ad-h2">{open.name}</p>
            <p className="ad-body ad-ltr" style={{ margin: 0 }}><a href={`tel:${open.mobile}`}>{open.mobile}</a></p>
            <p className="ad-small" style={{ margin: "4px 0 0" }}>{open.fulfill === "delivery" ? open.address : "استلام من الفرن"}</p>
          </Card>
          <div className="ad-dl" style={{ marginTop: "12px", borderTop: 0, paddingTop: 0 }}>
            {(open.items ?? []).map((i, idx) => (
              <div key={idx}><span className="ad-small">{i.label}</span><b className="ad-num">{money((Number(i.unit) || 0) * (Number(i.qty) || 0))}</b></div>
            ))}
          </div>
          <div className="ad-dl" style={{ marginTop: "12px" }}>
            <div><span className="ad-small">المجموع الفرعي</span><span className="ad-num">{money(Number(open.subtotal) || 0)}</span></div>
            <div><span className="ad-small">التوصيل</span><span className="ad-num">{money(Number(open.deliveryFee) || 0)}</span></div>
            <div><span className="ad-h2">الإجمالي</span><span className="ad-num">{money(Number(open.total) || 0)}</span></div>
            <div><span className="ad-small">الدفع</span><span className="ad-small">{open.pay === "cash" ? "كاش عند الاستلام" : open.pay === "vodafone" ? "فودافون كاش" : "إنستا باي"}</span></div>
          </div>
          <div className="ad-grid-2" style={{ marginTop: "16px" }}>
            <ButtonLink href={`tel:${open.mobile}`} variant="primary">اتصل بالعميل</ButtonLink>
            <ButtonLink href={`https://wa.me/2${open.mobile.replace(/^0/, "")}?text=${encodeURIComponent(`مرحبًا ${open.name}، بخصوص طلبك ${open.number} من المذاق الملكي`)}`} variant="whatsapp" external>واتساب</ButtonLink>
          </div>
          {STATUS_NEXT[normalizeStatus(open.status)] && (
            <div style={{ marginTop: "8px" }}>
              <Button variant="secondary" block onClick={() => advance(open)}>{STATUS_NEXT[normalizeStatus(open.status)]!.label}</Button>
            </div>
          )}
        </Sheet>
      )}

      <BottomNav value={tab} onChange={setTab} />
    </main>
  );
}
