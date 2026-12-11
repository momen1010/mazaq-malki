"use client";

import Link from "next/link";
import { useAdminData } from "@/components/admin/AdminShell";
import PageHeader from "@/components/admin/PageHeader";
import { signOutAdmin } from "@/lib/admin";
import { num } from "@/lib/admin/analytics";

export default function SettingsPage() {
  const { email, orders, overrides } = useAdminData();

  return (
    <>
      <PageHeader title="الإعدادات" />
      <div className="adm-page">
        <section className="adm-panel">
          <div className="adm-panel__head"><span className="adm-panel__title">الحساب</span></div>
          <div className="adm-panel__body">
            <div className="adm-dl">
              <div><span className="adm-sub">البريد المسجّل</span><span className="adm-ltr adm-strong">{email}</span></div>
              <div><span className="adm-sub">الصلاحية</span><span>صاحب الفرع — قراءة الطلبات وتعديل المنيو</span></div>
              <div><span className="adm-sub">طلبات محمّلة</span><span className="adm-num">{num(orders.length)}</span></div>
              <div><span className="adm-sub">أصناف معدّلة</span><span className="adm-num">{num(Object.keys(overrides).length)}</span></div>
            </div>
            <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
              <button type="button" className="adm-btn" onClick={() => signOutAdmin()}>تسجيل الخروج</button>
              <Link href="/" className="adm-btn adm-btn--ghost">فتح الموقع</Link>
            </div>
          </div>
        </section>

        <section className="adm-panel">
          <div className="adm-panel__head"><span className="adm-panel__title">مصادر البيانات</span></div>
          <div className="adm-panel__body">
            <div className="adm-dl">
              <div><span className="adm-sub">الطلبات</span><span className="adm-ltr">Firestore · orders</span></div>
              <div><span className="adm-sub">المنيو</span><span className="adm-ltr">Firestore · products</span></div>
              <div><span className="adm-sub">الأقسام</span><span className="adm-ltr">Firestore · categories</span></div>
            </div>
            <p className="adm-note" style={{ marginTop: 12 }}>
              كل الأرقام في اللوحة محسوبة من الطلبات نفسها، مفيش بيانات ثابتة أو تجريبية.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
