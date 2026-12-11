"use client";
import { useMemo, useState } from "react";
import { EXTRAS, money, SIZES, type Product } from "@/lib/data";
import { useCart } from "@/lib/cart";

export default function ProductClient({ product }: { product: Product }) {
  const { add, setOpen } = useCart();
  const [size, setSize] = useState("std");
  const [extras, setExtras] = useState<string[]>([]);
  const minQty = product.minQty ?? 1;
  const [qty, setQty] = useState(minQty);

  const unit = useMemo(() => {
    const mult = product.perPiece ? 1 : (SIZES.find((s) => s.id === size)?.mult ?? 1);
    return Math.round(product.price * mult) +
      extras.reduce((sum, e) => sum + (EXTRAS.find((x) => x.id === e)?.price ?? 0), 0);
  }, [product.price, product.perPiece, size, extras]);

  const toggleExtra = (id: string) =>
    setExtras((prev) => (prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]));

  return (
    <div className="mt-6 space-y-6">
      {product.perPiece && product.minQty ? (
        <p className="w-fit rounded-2xl bg-cream px-4 py-2.5 font-bold text-[#6B3A2A]">
          {money(product.price)} للقطعة — أقل طلب {product.minQty.toLocaleString("ar-EG")} قطع ({money(product.price * product.minQty)})، وبعدها كل قطعة بسعرها
        </p>
      ) : null}
      {!product.perPiece && (
      <fieldset>
        <legend className="font-bold">الحجم</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SIZES.map((s) => (
            <label key={s.id} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 font-semibold ${size === s.id ? "border-deep bg-deep text-[#FFF3D6]" : "border-line bg-surface"}`}>
              <input type="radio" name="size" value={s.id} checked={size === s.id} onChange={() => setSize(s.id)} className="sr-only" />
              {s.name} — {money(Math.round(product.price * s.mult))}
            </label>
          ))}
        </div>
      </fieldset>
      )}

      <fieldset>
        <legend className="font-bold">إضافات على ذوقك</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {EXTRAS.map((e) => {
            const active = extras.includes(e.id);
            return (
              <label key={e.id} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 font-semibold ${active ? "border-terra bg-cream text-[#6B3A2A]" : "border-line bg-surface"}`}>
                <input type="checkbox" checked={active} onChange={() => toggleExtra(e.id)} className="h-4 w-4 accent-[#894E40]" />
                {e.name} +{money(e.price)}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <div>
          <span id="qty-label" className="font-bold">الكمية{product.perPiece ? " (بالقطعة)" : ""}</span>
          <div className="mt-2 flex items-center gap-1" role="group" aria-labelledby="qty-label">
            <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="زيادة الكمية" className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-lg font-bold">+</button>
            <span className="min-w-10 text-center text-lg font-bold" aria-live="polite">{qty.toLocaleString("ar-EG")}</span>
            <button type="button" onClick={() => setQty((q) => Math.max(minQty, q - 1))} disabled={qty <= minQty} aria-label="تقليل الكمية" className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-lg font-bold">−</button>
          </div>
        </div>
        <p className="ms-auto text-lg">الإجمالي <b className="text-2xl text-deep dark:text-sand">{money(unit * qty)}</b></p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => add(product.id, size, extras, qty)}
          className="min-h-12 flex-1 rounded-full bg-deep px-7 font-bold text-[#FFF3D6] active:scale-[.98] sm:flex-none">
          إضافة للسلة
        </button>
        <button type="button" onClick={() => { add(product.id, size, extras, qty); setOpen(true); }}
          className="min-h-12 flex-1 rounded-full border-2 border-brown px-7 font-bold text-deep dark:text-sand sm:flex-none">
          اطلب دلوقتي
        </button>
      </div>
    </div>
  );
}
