"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  OWNER_EMAIL,
  createOwnerAccount,
  refreshVerification,
  resendVerification,
  sendResetLink,
  signInWithEmail,
  signInWithGoogle,
  signOutAdmin,
  watchAuth,
  watchOrders,
  watchProductOverrides,
  type AdminOrder,
  type ProductOverride,
} from "@/lib/admin";
import { IconClose, IconOrders, IconOverview, IconProducts, IconSettings } from "./Icons";
import { demoOrders } from "@/lib/admin/demo";

/** بيانات عرض للتطوير المحلي فقط — مستحيل تشتغل في بناء production. */
const DEMO = process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_ADMIN_DEMO === "1";

interface AdminData {
  orders: AdminOrder[];
  overrides: Record<string, ProductOverride>;
  error: string | null;
  loading: boolean;
  email: string | null;
}

const Ctx = createContext<AdminData>({ orders: [], overrides: {}, error: null, loading: true, email: null });

export function useAdminData() {
  return useContext(Ctx);
}

const NAV = [
  { href: "/admin", label: "نظرة عامة", icon: IconOverview },
  { href: "/admin/orders", label: "الطلبات", icon: IconOrders },
  { href: "/admin/products", label: "المنيو", icon: IconProducts },
  { href: "/admin/settings", label: "الإعدادات", icon: IconSettings },
];

type Gate = "loading" | "out" | "unverified" | "wrong" | "in";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/admin";
  const [user, setUser] = useState<{ email: string | null; verified: boolean } | null | "loading">("loading");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [overrides, setOverrides] = useState<Record<string, ProductOverride>>({});
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const [mode, setMode] = useState<"email" | "google">("email");
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const [demo] = useState(() => (DEMO ? demoOrders() : []));

  useEffect(() => {
    if (DEMO) { setUser({ email: OWNER_EMAIL, verified: true }); return; }
    return watchAuth((u) => setUser(u ? { email: u.email, verified: !!u.emailVerified } : null));
  }, []);

  const gate: Gate =
    user === "loading" ? "loading"
      : user === null ? "out"
        : (user.email ?? "").toLowerCase() !== OWNER_EMAIL ? "wrong"
          : user.verified ? "in" : "unverified";

  useEffect(() => {
    if (gate !== "in") return;
    if (DEMO) { setOrders(demo); setLoaded(true); return; }
    const stopOrders = watchOrders(
      (rows) => { setOrders(rows); setLoaded(true); },
      (e) => { setError(String((e as Error)?.message ?? e)); setLoaded(true); },
    );
    const stopProducts = watchProductOverrides(setOverrides, () => {});
    return () => { stopOrders(); stopProducts(); };
  }, [gate, demo]);

  const data = useMemo<AdminData>(
    () => ({ orders, overrides, error, loading: gate === "in" && !loaded, email: user && user !== "loading" ? user.email : null }),
    [orders, overrides, error, gate, loaded, user],
  );

  if (gate === "loading") {
    return <div data-admin><div className="adm-auth"><p className="adm-note">جارٍ التحقق من الحساب…</p></div></div>;
  }

  if (gate !== "in") {
    const run = async (key: string, fn: () => Promise<unknown>, done?: string) => {
      setError(null); setNotice(null); setBusy(key);
      try { await fn(); if (done) setNotice(done); }
      catch (e) { setError(readable(String((e as Error)?.message ?? e))); }
      finally { setBusy(null); }
    };

    return (
      <div data-admin>
      <div className="adm-auth">
        <div className="adm-auth__card">
          <div>
            <p className="adm-brand__name">المذاق الملكي</p>
            <p className="adm-auth__note">لوحة الطلبات والمبيعات. الدخول لصاحب الفرع فقط.</p>
          </div>

          {gate === "wrong" ? (
            <>
              <p className="adm-note adm-note--warn">الحساب المسجّل مش حساب صاحب الفرع. سجّل خروج وادخل بالحساب الصح.</p>
              <button type="button" className="adm-btn adm-btn--block" onClick={() => signOutAdmin()}>تسجيل الخروج</button>
            </>
          ) : gate === "unverified" ? (
            <>
              <p className="adm-note">الحساب <span className="adm-ltr adm-strong">{user && user !== "loading" ? user.email : ""}</span> لسه مش متأكد. افتح لينك التأكيد اللي في الإيميل وبعدها حدّث الحالة.</p>
              <button type="button" className="adm-btn adm-btn--primary adm-btn--block" disabled={busy === "check"}
                onClick={() => run("check", async () => {
                  const st = await refreshVerification();
                  setUser(st.email ? { email: st.email, verified: st.verified } : null);
                  if (!st.verified) setNotice("الحساب لسه مش متأكد. افتح اللينك اللي في الإيميل وجرّب تاني.");
                })}>حدّث الحالة</button>
              <button type="button" className="adm-btn adm-btn--block" disabled={busy === "resend"}
                onClick={() => run("resend", () => resendVerification(), "اتبعتت رسالة تأكيد تانية.")}>إعادة إرسال رسالة التأكيد</button>
              <button type="button" className="adm-btn adm-btn--ghost adm-btn--block" onClick={() => signOutAdmin()}>تسجيل الخروج</button>
            </>
          ) : (
            <>
              <div className="adm-seg" role="group" aria-label="طريقة الدخول">
                <button type="button" className="adm-seg__btn" aria-pressed={mode === "email"} onClick={() => { setMode("email"); setError(null); }}>إيميل وباسورد</button>
                <button type="button" className="adm-seg__btn" aria-pressed={mode === "google"} onClick={() => { setMode("google"); setError(null); }}>Google</button>
              </div>

              {mode === "google" ? (
                <button type="button" className="adm-btn adm-btn--primary adm-btn--block" disabled={busy === "google"}
                  onClick={() => run("google", () => signInWithGoogle())}>الدخول بحساب Google</button>
              ) : (
                <div className="adm-stack" style={{ gap: 12 }}>
                  <label className="adm-field">
                    <span className="adm-label">الإيميل</span>
                    <input className="adm-input adm-ltr" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">الباسورد</span>
                    <input className="adm-input adm-ltr" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
                  </label>
                  <button type="button" className="adm-btn adm-btn--primary adm-btn--block" disabled={busy === "in"}
                    onClick={() => run("in", () => signInWithEmail(email, password))}>دخول</button>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button type="button" className="adm-btn adm-btn--sm" style={{ flex: 1 }} disabled={busy === "new"}
                      onClick={() => run("new", async () => {
                        if (email.trim().toLowerCase() !== OWNER_EMAIL) throw new Error("الإيميل ده مش إيميل صاحب الفرع.");
                        await createOwnerAccount(email, password);
                      }, "اتعمل الحساب. بص على إيميلك واضغط لينك التأكيد.")}>إنشاء الحساب أول مرة</button>
                    <button type="button" className="adm-btn adm-btn--sm" style={{ flex: 1 }} disabled={busy === "reset"}
                      onClick={() => run("reset", () => sendResetLink(email), "اتبعت لينك تغيير الباسورد على الإيميل.")}>نسيت الباسورد</button>
                  </div>
                </div>
              )}
            </>
          )}

          {notice ? <p className="adm-note">{notice}</p> : null}
          {error ? <p className="adm-error">{error}</p> : null}
          <Link href="/" className="adm-linkbtn">رجوع للموقع</Link>
        </div>
      </div>
      </div>
    );
  }

  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const openCount = orders.filter((o) => ["new", "preparing", "out"].includes(String(o.status))).length;

  return (
    <div data-admin>
    <div className="adm-app">
      <aside className="adm-side">
        <div className="adm-brand">
          <span className="adm-brand__mark" aria-hidden="true">م</span>
          <span>
            <span className="adm-brand__name">المذاق الملكي</span>
            <span className="adm-brand__sub">لوحة التحكم</span>
          </span>
        </div>

        <nav className="adm-nav" aria-label="أقسام اللوحة">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="adm-nav__item" aria-current={active(item.href) ? "page" : undefined}>
                <Icon />
                <span>{item.label}</span>
                {item.href === "/admin/orders" && openCount > 0 ? <span className="adm-nav__count">{openCount.toLocaleString("en-US")}</span> : null}
              </Link>
            );
          })}
        </nav>

        <div className="adm-side__foot">
          <span className="adm-who">{data.email}</span>
          <button type="button" className="adm-linkbtn" onClick={() => signOutAdmin()}>تسجيل الخروج</button>
        </div>
      </aside>

      <div className="adm-main">
        <Ctx.Provider value={data}>{children}</Ctx.Provider>
      </div>

      <nav className="adm-bottom" aria-label="أقسام اللوحة">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="adm-bottom__item" aria-current={active(item.href) ? "page" : undefined}>
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
    </div>
  );
}

function readable(message: string): string {
  if (/auth\/invalid-credential|wrong-password|invalid-login-credentials/.test(message)) return "الإيميل أو الباسورد مش صح.";
  if (/auth\/user-not-found/.test(message)) return "مفيش حساب بالإيميل ده. اضغط «إنشاء الحساب أول مرة».";
  if (/auth\/email-already-in-use/.test(message)) return "الحساب موجود بالفعل. استخدم «نسيت الباسورد» لو مش فاكره.";
  if (/auth\/too-many-requests/.test(message)) return "محاولات كتير. استنى شوية وجرّب تاني.";
  if (/auth\/popup-closed-by-user|cancelled-popup/.test(message)) return "اتقفلت نافذة الدخول قبل ما تخلص.";
  if (/auth\/weak-password/.test(message)) return "الباسورد قصير. ٦ حروف على الأقل.";
  if (/auth\/invalid-email/.test(message)) return "الإيميل مش مكتوب صح.";
  if (/auth\/network-request-failed/.test(message)) return "الشبكة واقعة. جرّب تاني.";
  return message;
}
