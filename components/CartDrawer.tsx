"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { byId, DELIVERY_CITY, money, SIZES } from "@/lib/data";

const COMPLEMENTS: Record<string, string[]> = {
  feteer: ["honey-bee", "cheese"],
  fino: ["cheese", "croissant"],
  kunafa: ["mixed-nuts", "honey-nuts"],
  baqsamat: ["honey-bee", "menin-agwa"],
  "menin-agwa": ["baqsamat", "honey-bee"],
  torte: ["gateaux-choco", "gateaux-fruit"],
  croissant: ["honey-bee", "fino"],
  basbousa: ["mixed-nuts", "ommali"],
};
import { useCart } from "@/lib/cart";
import { asset } from "@/lib/asset";
import MobileCartBar from "./MobileCartBar";

export default function CartDrawer() {
  const { items, count, subtotal, open, setOpen, setQty, remove, fee, toast, add, rewardAvailable } = useCart();
  const inCart = new Set(items.map((i) => i.id));
  const suggestions = [...new Set(items.flatMap((i) => COMPLEMENTS[i.id] ?? []))]
    .filter((id) => !inCart.has(id)).slice(0, 3).map(byId).filter((x) => x !== undefined);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    if (open) { document.addEventListener("keydown", onKey); document.body.style.overflow = "hidden"; }
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, setOpen]);

  return (
    <>
      <div aria-live="polite" className={`fixed bottom-32 start-1/2 z-[80] w-max max-w-[92vw] text-center lg:bottom-6 -translate-x-1/2 rounded-full bg-deep px-5 py-2.5 font-semibold text-[#FFF3D6] shadow-xl transition rtl:translate-x-1/2 ${toast ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        {toast || " "}
      </div>
      <MobileCartBar />
      {open && (
        <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="سلة التسوق">
          <button type="button" aria-label="إغلاق السلة" onClick={() => setOpen(false)} className="absolute inset-0 h-full w-full bg-black/45" />
          <aside className="cart-drawer-in absolute inset-y-0 start-0 flex w-[min(420px,94vw)] flex-col rounded-e-[26px] border-e border-[#E8D3A8] bg-surface shadow-2xl dark:border-line">
            <div className="flex items-center justify-between border-b border-line p-4">
              <div><h2 className="font-display text-2xl">🧺 سلة التسوق</h2>{items.length > 0 && <p className="text-sm font-semibold text-muted">{count.toLocaleString("ar-EG")} قطعة • {money(subtotal)}</p>}</div>
              <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق" className="grid h-12 w-12 flex-none place-items-center rounded-full border border-line bg-cream/70 text-xl transition active:scale-90 dark:bg-surface">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {items.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="font-display text-xl">السلة فاضية</p>
                  <p className="mt-2 text-muted">الفرن سخن والأصناف مستنياك في المنيو.</p>
                  <Link href="/menu" onClick={() => setOpen(false)} className="mt-5 inline-flex min-h-11 items-center rounded-full bg-deep px-6 font-bold text-[#FFF3D6]">تصفح المنيو</Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => {
                    const p = byId(item.id); if (!p) return null;
                    const sizeName = SIZES.find((s) => s.id === item.size)?.name;
                    return (
                      <li key={item.key} className="flex gap-3 rounded-[20px] border border-[#E8D3A8] bg-[#FFFDF6] p-3 shadow-[0_8px_24px_rgba(137,78,64,0.08)] dark:border-line dark:bg-surface">
                        <Image src={asset(p.img)} alt="" width={160} height={120} className="h-[80px] w-24 flex-none rounded-2xl object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="font-bold leading-snug">{p.name}</p>
                          <p className="text-xs text-muted">{p.perPiece ? `${money(p.price)} للقطعة — أقل طلب ${(p.minQty ?? 1).toLocaleString("ar-EG")} قطع` : sizeName}</p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1" aria-label={`كمية ${p.name}`}>
                              <button type="button" onClick={() => setQty(item.key, item.qty + 1)} aria-label="زيادة الكمية" className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-l from-terra to-deep text-xl font-bold text-[#FFF7E8] shadow transition active:scale-90">+</button>
                              <span className="min-w-9 text-center text-lg font-extrabold">{item.qty.toLocaleString("ar-EG")}</span>
                              <button type="button" onClick={() => setQty(item.key, item.qty - 1)} disabled={item.qty <= (p.minQty ?? 1)} aria-label="تقليل الكمية" className="grid h-11 w-11 place-items-center rounded-full border border-line bg-cream/80 text-xl font-bold transition active:scale-90 disabled:opacity-35 dark:bg-surface">−</button>
                            </div>
                            <p className="font-bold text-deep dark:text-sand">{money(item.unit * item.qty)}</p>
                          </div>
                          <button type="button" onClick={() => remove(item.key)} className="mt-1 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-bold text-[#A83226] transition hover:bg-[#A83226]/10 active:scale-95">🗑 حذف من السلة</button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {items.length > 0 && suggestions.length > 0 && (
                <div className="mt-5 rounded-2xl border border-dashed border-terra bg-cream/60 p-3">
                  <p className="font-display text-lg text-deep">✨ كمّل طلبك</p>
                  <p className="text-xs text-muted">أصناف بتليق على اللي في سلتك.</p>
                  <ul className="mt-3 space-y-2">
                    {suggestions.map((p) => (
                      <li key={p.id} className="flex items-center gap-3 rounded-xl bg-surface p-2">
                        <Image src={asset(p.img)} alt="" width={120} height={90} className="h-11 w-14 flex-none rounded-lg object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold">{p.name}</p>
                          <p className="text-xs text-muted">{money(p.price)}{p.perPiece ? " للقطعة" : ""}</p>
                        </div>
                        <button type="button" onClick={() => add(p.id, "std", [], p.minQty ?? 1)}
                          aria-label={`إضافة ${p.name} إلى السلة`}
                          className="min-h-11 flex-none rounded-full bg-gradient-to-l from-terra to-deep px-4 text-sm font-extrabold text-[#FFF7E8] shadow transition hover:brightness-110 active:scale-95">أضف +</button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {items.length > 0 && (
              <div className="space-y-3 border-t border-line bg-surface p-4" style={{ paddingBottom: "calc(16px + env(safe-area-inset-bottom))" }}>
                <p className="rounded-xl bg-cream px-3 py-2 text-sm font-semibold text-[#6B3A2A]">{rewardAvailable ? "🎉 مكافأة أختامك جاهزة: التوصيل مجانًا في الطلب ده داخل مغاغة." : `التوصيل داخل ${DELIVERY_CITY} برسوم ثابتة ${money(fee)}، وبدون حد أدنى للطلب — أي طلب يوصل.`}</p>
                <dl className="space-y-1 text-sm">
                  <div className="flex justify-between"><dt>المجموع الفرعي</dt><dd>{money(subtotal)}</dd></div>
                  <div className="flex justify-between"><dt>رسوم التوصيل داخل مغاغة</dt><dd>{fee === 0 ? "مجاني 👑" : money(fee)}</dd></div>
                  <div className="flex justify-between text-base font-bold"><dt>الإجمالي</dt><dd>{money(subtotal + fee)}</dd></div>
                </dl>
                <Link href="/checkout" onClick={() => setOpen(false)}
                  className="flex min-h-14 items-center justify-center rounded-full bg-gradient-to-l from-[#7A1F1F] to-deep text-lg font-extrabold text-[#FFE9B8] shadow-[0_10px_26px_rgba(122,31,31,0.35)] transition hover:brightness-110 active:scale-[0.98]">
                  إتمام الطلب
                </Link>
                <button type="button" onClick={() => setOpen(false)} className="min-h-12 w-full rounded-full border border-line font-bold text-terra transition active:scale-[0.98]">كمّل تسوق</button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
