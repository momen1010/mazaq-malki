"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { byId, money, PRODUCTS } from "@/lib/data";
import { useCart } from "@/lib/cart";
import { arNum } from "@/lib/forms";
import { asset } from "@/lib/asset";

const GIFTABLE = ["baqsamat", "menin-agwa", "menin-plain", "honey-bee", "honey-nuts", "mixed-nuts", "gateaux-choco", "gateaux-fruit", "basbousa", "croissant"];

const PRESETS: { budget: number; title: string; desc: string; items: { id: string; qty: number }[] }[] = [
  {
    budget: 200, title: "علبة الزيارة الخفيفة", desc: "بقسماط ومنين وجاتوه — تدخل بيها أي بيت وانت رافع راسك.",
    items: [{ id: "baqsamat", qty: 1 }, { id: "menin-plain", qty: 1 }, { id: "gateaux-choco", qty: 1 }],
  },
  {
    budget: 300, title: "علبة الشاي الملكية", desc: "بقسماط ومنين بالعجوة وعسل نحل، رفقة الشاي المثالية.",
    items: [{ id: "baqsamat", qty: 1 }, { id: "menin-agwa", qty: 1 }, { id: "gateaux-fruit", qty: 2 }],
  },
  {
    budget: 500, title: "العلبة الملكية الكبيرة", desc: "عسل بالمكسرات ومنين بالعجوة وبقسماط بالسمسم — هدية تليق بالمناسبات.",
    items: [{ id: "honey-nuts", qty: 1 }, { id: "menin-agwa", qty: 1 }, { id: "baqsamat", qty: 1 }],
  },
];

const presetTotal = (items: { id: string; qty: number }[]) =>
  items.reduce((s, i) => s + (byId(i.id)?.price ?? 0) * i.qty, 0);

export default function GiftBoxClient() {
  const { addMany, setOpen } = useCart();
  const [box, setBox] = useState<Record<string, number>>({ baqsamat: 1, "menin-agwa": 1 });
  const [added, setAdded] = useState("");

  const boxItems = useMemo(
    () => Object.entries(box).filter(([, q]) => q > 0).map(([id, qty]) => ({ product: byId(id)!, qty })).filter((x) => x.product),
    [box],
  );
  const boxTotal = boxItems.reduce((s, x) => s + x.product.price * x.qty, 0);
  const boxCount = boxItems.reduce((s, x) => s + x.qty, 0);

  const setQty = (id: string, qty: number) =>
    setBox((prev) => ({ ...prev, [id]: Math.max(0, Math.min(20, qty)) }));

  function addBoxToCart(items: { id: string; qty: number }[], label: string) {
    addMany(items);
    setAdded(label);
    setOpen(true);
  }

  return (
    <section className="mx-auto w-[min(1180px,100%-32px)] py-10">
      <h1 className="font-display text-4xl leading-tight text-deep dark:text-sand sm:text-5xl">🎁 علبة الهدية الملكية</h1>
      <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">
        اختار علبة جاهزة على قد ميزانيتك، أو ابنِ علبتك بنفسك من البقسماط والمنين والعسل والمكسرات والجاتوه، وضيفها للسلة بضغطة واحدة.
      </p>

      <h2 className="mt-10 font-display text-3xl text-deep dark:text-sand">علب جاهزة بميزانيتك</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {PRESETS.map((preset) => {
          const total = presetTotal(preset.items);
          return (
            <article key={preset.budget} className="flex flex-col rounded-[20px] border border-terra/60 bg-surface p-5 shadow-[0_6px_18px_rgba(137,78,64,.08)]">
              <p className="w-fit rounded-full bg-cream px-3 py-1 text-sm font-bold text-[#6B3A2A]">في حدود {money(preset.budget)}</p>
              <h3 className="mt-3 font-display text-2xl">{preset.title}</h3>
              <p className="mt-1 text-sm leading-7 text-muted">{preset.desc}</p>
              <ul className="mt-3 flex-1 space-y-1.5 text-sm">
                {preset.items.map((i) => (
                  <li key={i.id} className="flex justify-between gap-2">
                    <span>{byId(i.id)?.name} × {arNum(i.qty)}</span>
                    <b>{money((byId(i.id)?.price ?? 0) * i.qty)}</b>
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex justify-between border-t border-line pt-3 text-lg font-bold">
                <span>إجمالي العلبة</span><span className="text-deep dark:text-sand">{money(total)}</span>
              </p>
              <button type="button" onClick={() => addBoxToCart(preset.items, preset.title)}
                className="mt-3 min-h-12 rounded-full bg-terra font-bold text-[#FFF7E8] transition hover:bg-brown active:scale-[.98]">
                ضيف العلبة للسلة
              </button>
            </article>
          );
        })}
      </div>

      <h2 className="mt-12 font-display text-3xl text-deep dark:text-sand">أو ابنِ علبتك بنفسك</h2>
      <p className="mt-1 text-muted">زوّد ونقّص زي ما تحب، والإجمالي بيتحسب قدامك.</p>
      <div className="mt-5 grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        <ul className="grid gap-3 sm:grid-cols-2">
          {GIFTABLE.map((id) => {
            const p = PRODUCTS.find((x) => x.id === id)!;
            const qty = box[id] ?? 0;
            return (
              <li key={id} className={`flex items-center gap-3 rounded-2xl border p-3 ${qty > 0 ? "border-terra bg-cream/60" : "border-line bg-surface"}`}>
                <Image src={asset(p.img)} alt="" width={160} height={120} className="h-16 w-20 flex-none rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-snug">{p.name}</p>
                  <p className="text-sm text-muted">{p.weight}</p>
                  <p className="font-bold text-deep dark:text-sand">{money(p.price)}</p>
                </div>
                <div className="flex flex-none items-center gap-1" aria-label={`كمية ${p.name} في العلبة`}>
                  <button type="button" aria-label="زيادة" onClick={() => setQty(id, qty + 1)}
                    className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface font-bold">+</button>
                  <span className="min-w-7 text-center font-bold">{arNum(qty)}</span>
                  <button type="button" aria-label="تقليل" onClick={() => setQty(id, qty - 1)} disabled={qty === 0}
                    className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface font-bold disabled:opacity-35">−</button>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="rounded-[20px] border border-terra bg-cream p-5 lg:sticky lg:top-32" aria-label="ملخص علبتك">
          <h3 className="font-display text-2xl text-deep">علبتك الملكية 🎁</h3>
          {boxItems.length === 0 ? (
            <p className="mt-3 leading-7 text-[#6B3A2A]">العلبة لسه فاضية. اختار أول صنف من القائمة وابدأ التشكيلة.</p>
          ) : (
            <ul className="mt-3 space-y-1.5 text-sm text-[#6B3A2A]">
              {boxItems.map(({ product, qty }) => (
                <li key={product.id} className="flex justify-between gap-2">
                  <span>{product.name} × {arNum(qty)}</span><b>{money(product.price * qty)}</b>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 flex justify-between border-t border-terra/40 pt-3 text-lg font-bold text-deep">
            <span>الإجمالي ({arNum(boxCount)} صنف)</span><span>{money(boxTotal)}</span>
          </p>
          <button type="button" disabled={boxItems.length === 0}
            onClick={() => addBoxToCart(boxItems.map(({ product, qty }) => ({ id: product.id, qty })), "علبتك المخصصة")}
            className="mt-4 min-h-12 w-full rounded-full bg-deep font-bold text-[#FFF3D6] active:scale-[.98] disabled:opacity-40">
            ضيف العلبة كلها للسلة
          </button>
          {added && <p className="mt-3 text-center font-semibold text-[#4C6B2F]" aria-live="polite">اتضافت {added} للسلة ✓</p>}
          <p className="mt-3 text-center text-xs leading-6 text-muted">
            عايز كارت إهداء أو تغليف خاص؟ اكتبه في رسالة الطلب واتساب أو شوف <Link href="/occasions" className="font-bold text-terra underline-offset-4 hover:underline">حجز المناسبات</Link>.
          </p>
        </aside>
      </div>
    </section>
  );
}
