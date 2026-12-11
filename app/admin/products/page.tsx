"use client";

import { useMemo, useState } from "react";
import { useAdminData } from "@/components/admin/AdminShell";
import PageHeader from "@/components/admin/PageHeader";
import { saveProductOverride, type ProductOverride } from "@/lib/admin";
import { CATS, PRODUCTS, money } from "@/lib/data";
import { IconSearch } from "@/components/admin/Icons";
import { num } from "@/lib/admin/analytics";

export default function ProductsPage() {
  const { overrides, loading } = useAdminData();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const rows = useMemo(() => {
    const needle = q.trim();
    return PRODUCTS.filter((p) => (cat === "all" || p.cat === cat) && (!needle || `${p.name} ${p.desc}`.includes(needle)));
  }, [q, cat]);

  const changed = Object.keys(overrides).length;

  async function save(id: string, patch: ProductOverride) {
    setError(null);
    try {
      await saveProductOverride(id, patch);
      setSaved(id);
      window.setTimeout(() => setSaved((cur) => (cur === id ? null : cur)), 1600);
    } catch (e) {
      setError(String((e as Error)?.message ?? e));
    }
  }

  return (
    <>
      <PageHeader title="المنيو" meta={loading ? "بنجيب البيانات…" : `${num(PRODUCTS.length)} صنف · ${num(changed)} معدّل`} />

      <div className="adm-page">
        <p className="adm-note" style={{ margin: 0 }}>
          التعديل هنا بيتحفظ في Firestore وبيظهر للعميل على طول. السعر بالجنيه، والوحدة زي ما هي في الكارت.
        </p>

        {error ? <p className="adm-error">{error}</p> : null}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <div className="adm-seg" role="group" aria-label="تصفية بالقسم">
            <button type="button" className="adm-seg__btn" aria-pressed={cat === "all"} onClick={() => setCat("all")}>الكل</button>
            {CATS.map((c) => (
              <button key={c.id} type="button" className="adm-seg__btn" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.name}</button>
            ))}
          </div>
          <label style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
            <span style={{ position: "absolute", insetInlineStart: 8, color: "#A8A29E", display: "inline-flex" }}><IconSearch size={15} /></span>
            <input className="adm-input" style={{ paddingInlineStart: 30, width: 220 }} placeholder="اسم الصنف" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث في المنيو" />
          </label>
        </div>

        <section className="adm-panel">
          {rows.length === 0 ? (
            <div className="adm-empty">
              <p className="adm-empty__title">مفيش أصناف مطابقة</p>
              <p className="adm-empty__text">جرّب قسم تاني أو امسح كلمة البحث.</p>
            </div>
          ) : (
            <div className="adm-tablewrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th scope="col">الصنف</th>
                    <th scope="col">القسم</th>
                    <th scope="col">السعر</th>
                    <th scope="col">الوحدة</th>
                    <th scope="col">الحالة</th>
                    <th scope="col" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => {
                    const ov = overrides[p.id] ?? {};
                    const price = typeof ov.price === "number" ? ov.price : p.price;
                    const available = ov.available !== false;
                    return (
                      <tr key={p.id} style={{ cursor: "default" }}>
                        <td>
                          <span className="adm-strong" style={{ display: "block" }}>{ov.name ?? p.name}</span>
                          <span className="adm-sub">{p.weight}</span>
                        </td>
                        <td className="adm-sub">{CATS.find((c) => c.id === p.cat)?.name}</td>
                        <td>
                          <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <input
                              className="adm-input adm-input--num"
                              style={{ width: 78, height: 30 }}
                              type="number"
                              min={0}
                              step={1}
                              defaultValue={price}
                              aria-label={`سعر ${p.name}`}
                              onBlur={(e) => {
                                const val = Number(e.target.value);
                                if (Number.isFinite(val) && val >= 0 && val !== price) void save(p.id, { price: val });
                              }}
                            />
                            <span className="adm-sub">ج.م</span>
                          </div>
                        </td>
                        <td className="adm-sub">{p.perPiece ? `${num(p.minQty ?? 1)} قطع كحد أدنى` : "الوحدة كاملة"}</td>
                        <td>
                          <button
                            type="button"
                            className="adm-btn adm-btn--sm"
                            aria-pressed={available}
                            onClick={() => void save(p.id, { available: !available })}
                            style={available ? undefined : { color: "#78716C" }}
                          >
                            {available ? "متاح" : "غير متاح"}
                          </button>
                        </td>
                        <td className="adm-sub" style={{ width: 70 }}>{saved === p.id ? "اتحفظ" : ""}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="adm-note" style={{ margin: 0 }}>
          الصنف اللي تخليه «غير متاح» بيظهر للعميل بعلامة «خلص النهاردة» ومش بيتضاف للسلة. السعر المعدّل بيظهر في المنيو وصفحة الصنف والسلة.
        </p>
      </div>
    </>
  );
}
