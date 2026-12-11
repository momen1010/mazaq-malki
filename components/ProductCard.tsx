"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { money, type Product } from "@/lib/data";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { asset } from "@/lib/asset";

export default function ProductCard({ product: base }: { product: Product }) {
  const { add, items, setQty, remove, favorites, toggleFavorite } = useCart();
  const { byId, soldOut } = useCatalog();
  const product = byId(base.id) ?? base;
  const out = soldOut(base.id);
  const fav = favorites.includes(product.id);
  const minQty = product.minQty ?? 1;
  // الصنف القياسي (بدون حجم/إضافات) هو اللي بيتحكم فيه عدّاد الكارت
  const inCart = items.find((i) => i.id === product.id && i.size === "std" && i.extras.length === 0);
  const qty = inCart?.qty ?? 0;
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const handleAdd = () => {
    add(product.id, "std", [], minQty);
    setJustAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[22px] border border-[#E8D3A8] bg-surface shadow-[0_10px_30px_rgba(137,78,64,0.10)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(137,78,64,0.18)] dark:border-line">
      <Link href={`/product/${product.id}`} className="relative block overflow-hidden" aria-label={`عرض ${product.name}`}>
        <Image src={asset(product.img)} alt={product.name} width={800} height={600}
          sizes="(max-width: 560px) 50vw, (max-width: 1024px) 33vw, 280px"
          className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#3E241B]/35 to-transparent" />
        {product.tag && <span className="absolute start-2.5 top-2.5 rounded-full bg-gradient-to-l from-[#B8860B] to-[#8A5A12] px-3 py-1 text-xs font-bold text-[#FFF7E0] shadow">{product.tag}</span>}
        {out && <span className="absolute inset-0 grid place-items-center bg-deep/55 text-lg font-bold text-[#FFF3D6]">خلص النهاردة</span>}
        {qty > 0 && !out && (
          <span className="absolute bottom-2.5 start-2.5 rounded-full bg-[#7A1F1F] px-3 py-1 text-xs font-bold text-[#FFE9B8] shadow">
            ✓ في السلة × {qty.toLocaleString("ar-EG")}
          </span>
        )}
      </Link>
      <button type="button" onClick={() => toggleFavorite(product.id)} aria-pressed={fav}
        aria-label={fav ? `إزالة ${product.name} من المفضلة` : `إضافة ${product.name} إلى المفضلة`}
        className={`absolute end-2.5 top-2.5 grid h-11 w-11 place-items-center rounded-full border text-xl shadow transition active:scale-90 ${fav ? "border-[#7A1F1F] bg-[#7A1F1F] text-[#FFE9B8]" : "border-line bg-surface/95 text-terra"}`}>
        {fav ? "❤" : "♡"}
      </button>
      <div className="flex flex-1 flex-col gap-1 p-3.5 sm:p-4">
        <h3 className="font-display text-lg leading-snug sm:text-xl">
          <Link href={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="flex-1 text-sm text-muted">{product.desc}</p>
        <p className="text-sm text-muted">{product.weight}</p>
        {product.perPiece && product.minQty ? (
          <p className="w-fit rounded-full bg-cream px-2.5 py-0.5 text-xs font-bold text-[#6B3A2A]">
            {money(product.price)} للقطعة — أقل طلب {product.minQty.toLocaleString("ar-EG")} قطع ({money(product.price * product.minQty)})
          </p>
        ) : null}
        <p className="mt-1.5 text-lg font-extrabold text-deep dark:text-sand sm:text-xl">
          {money(product.price)}{product.perPiece ? <span className="text-sm font-semibold"> للقطعة</span> : null}
        </p>

        {out ? (
          <p className="mt-2 flex min-h-[52px] w-full items-center justify-center rounded-full border border-line bg-cream/60 font-extrabold text-muted">غير متاح النهاردة</p>
        ) : qty === 0 ? (
          <button type="button" onClick={handleAdd}
            className="mt-2 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-l from-terra to-deep text-base font-extrabold text-[#FFF7E8] shadow-[0_8px_20px_rgba(137,78,64,0.35)] transition hover:brightness-110 active:scale-[0.97]"
            aria-label={`إضافة ${product.name} إلى السلة`}>
            <span aria-hidden="true" className="text-xl leading-none">🛒</span>
            أضف للسلة
            <span aria-hidden="true" className="text-xl leading-none">+</span>
          </button>
        ) : (
          <div className={`mt-2 rounded-full border-2 p-1 transition ${justAdded ? "border-[#B8860B] bg-[#FFF3D6] dark:bg-[#3A2A18]" : "border-[#E8D3A8] bg-cream/70 dark:border-line dark:bg-surface"}`}
            aria-label={`كمية ${product.name} في السلة`}>
            <div className="flex items-center justify-between gap-1">
              {qty <= minQty ? (
                <button type="button" onClick={() => inCart && remove(inCart.key)}
                  aria-label={`حذف ${product.name} من السلة`}
                  className="grid h-12 w-12 flex-none place-items-center rounded-full bg-surface text-lg shadow-sm transition active:scale-90">
                  🗑
                </button>
              ) : (
                <button type="button" onClick={() => inCart && setQty(inCart.key, qty - 1)}
                  aria-label={`تقليل كمية ${product.name}`}
                  className="grid h-12 w-12 flex-none place-items-center rounded-full bg-surface text-2xl font-bold shadow-sm transition active:scale-90">
                  −
                </button>
              )}
              <p className="min-w-0 text-center leading-tight" aria-live="polite">
                <span className="block text-base font-extrabold">
                  {justAdded ? "✓ اتضاف" : `${qty.toLocaleString("ar-EG")}${product.perPiece ? " قطع" : ""}`}
                </span>
                <span className="block text-xs font-semibold text-muted">{money(product.price * qty)}</span>
              </p>
              <button type="button" onClick={() => inCart && setQty(inCart.key, qty + 1)}
                aria-label={`زيادة كمية ${product.name}`}
                className="grid h-12 w-12 flex-none place-items-center rounded-full bg-gradient-to-l from-terra to-deep text-2xl font-bold text-[#FFF7E8] shadow transition hover:brightness-110 active:scale-90">
                +
              </button>
            </div>
          </div>
        )}

        {product.id === "fino" && (
          <p className="mt-1.5 text-center text-xs leading-5 text-muted">
            شراء مرة واحدة عادي، من غير اشتراك.{" "}
            <Link href="/fino-daily" className="font-bold text-terra underline-offset-4 hover:underline">أو اشتراك يومي اختياري</Link>
          </p>
        )}
      </div>
    </article>
  );
}
