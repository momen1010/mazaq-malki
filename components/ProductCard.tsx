"use client";
import Image from "next/image";
import Link from "next/link";
import { money, type Product } from "@/lib/data";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { asset } from "@/lib/asset";

export default function ProductCard({ product: base }: { product: Product }) {
  const { add, favorites, toggleFavorite } = useCart();
  const { byId, soldOut } = useCatalog();
  const product = byId(base.id) ?? base;
  const out = soldOut(base.id);
  const fav = favorites.includes(product.id);
  return (
    <article className="relative flex flex-col overflow-hidden rounded-[18px] border border-line bg-surface">
      <Link href={`/product/${product.id}`} className="relative block" aria-label={`عرض ${product.name}`}>
        <Image src={asset(product.img)} alt={product.name} width={800} height={600}
          sizes="(max-width: 560px) 50vw, (max-width: 1024px) 33vw, 280px"
          className="aspect-[4/3] w-full object-cover" />
        {product.tag && <span className="absolute start-2.5 top-2.5 rounded-full bg-deep px-3 py-0.5 text-xs font-bold text-[#FFF3D6]">{product.tag}</span>}
        {out && <span className="absolute inset-0 grid place-items-center bg-deep/55 text-lg font-bold text-[#FFF3D6]">خلص النهاردة</span>}
      </Link>
      <button type="button" onClick={() => toggleFavorite(product.id)} aria-pressed={fav}
        aria-label={fav ? `إزالة ${product.name} من المفضلة` : `إضافة ${product.name} إلى المفضلة`}
        className={`absolute end-2.5 top-2.5 grid h-11 w-11 place-items-center rounded-full border text-xl shadow transition active:scale-90 ${fav ? "border-terra bg-terra text-white" : "border-line bg-surface/95 text-terra"}`}>
        {fav ? "❤" : "♡"}
      </button>
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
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
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-base font-bold text-deep dark:text-sand sm:text-lg">
            {money(product.price)}{product.perPiece ? <span className="text-sm font-semibold"> للقطعة</span> : null}
          </p>
          {out ? (
            <span className="min-h-11 rounded-full border border-line px-4 py-2 text-sm font-bold text-muted">غير متاح</span>
          ) : (
            <button type="button" onClick={() => add(product.id, "std", [], product.minQty ?? 1)}
              className="min-h-11 rounded-full bg-terra px-4 font-bold text-[#FFF7E8] transition hover:bg-brown active:scale-95"
              aria-label={`إضافة ${product.name} إلى السلة`}>
              إضافة +
            </button>
          )}
        </div>
        {product.id === "fino" && (
          <p className="mt-1 text-xs leading-5 text-muted">
            شراء مرة واحدة عادي، من غير اشتراك.{" "}
            <Link href="/fino-daily" className="font-bold text-terra underline-offset-4 hover:underline">أو اشتراك يومي اختياري</Link>
          </p>
        )}
      </div>
    </article>
  );
}
