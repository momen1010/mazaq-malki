"use client";
import Link from "next/link";
import { byId, money } from "@/lib/data";
import { STAMPS_GOAL, useCart } from "@/lib/cart";
import ProductCard from "./ProductCard";

export function LoyaltyCard() {
  const { stamps, rewardAvailable } = useCart();
  return (
    <div className="rounded-[22px] border border-terra bg-cream p-5 sm:p-6" aria-label="بطاقة أختام نقاط المذاق الملكي">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl text-deep">👑 نقاط المذاق الملكي</h3>
          <p className="mt-1 max-w-md text-sm leading-7 text-[#6B3A2A]">
            كل طلب من الموقع بختم على جهازك. اجمع {STAMPS_GOAL.toLocaleString("ar-EG")} أختام وخد توصيل طلبك اللي بعده مجانًا داخل مغاغة.
          </p>
        </div>
        <span className="rounded-full bg-deep px-4 py-1.5 font-bold text-[#FFF3D6]">
          {stamps.toLocaleString("ar-EG")} / {STAMPS_GOAL.toLocaleString("ar-EG")} أختام
        </span>
      </div>
      <div className="mt-4 flex items-center gap-2" role="img" aria-label={`عندك ${stamps} من ${STAMPS_GOAL} أختام`}>
        {Array.from({ length: STAMPS_GOAL }).map((_, i) => (
          <span key={i} aria-hidden="true"
            className={`grid h-12 w-12 flex-1 place-items-center rounded-full border-2 text-xl sm:flex-none ${i < stamps ? "border-deep bg-deep text-[#FFF3D6]" : "border-dashed border-brown/50 bg-surface text-brown/50"}`}>
            {i < stamps ? "👑" : "✦"}
          </span>
        ))}
      </div>
      <p className="mt-3 font-semibold text-[#6B3A2A]" aria-live="polite">
        {rewardAvailable
          ? "🎉 مبروك! مكافأتك جاهزة: رسوم التوصيل صفر في طلبك الجاي، وهتتطبق تلقائيًا عند إتمام الطلب."
          : stamps === 0
            ? "لسه ما بدأتش؟ أول طلب هيحط أول ختم في بطاقتك."
            : `فاضلك ${(STAMPS_GOAL - stamps).toLocaleString("ar-EG")} ${STAMPS_GOAL - stamps === 1 ? "طلب" : "طلبات"} على التوصيل المجاني.`}
      </p>
    </div>
  );
}

export default function HomeExtras() {
  const { lastOrder, reorder, favorites } = useCart();
  const favProducts = favorites.map(byId).filter((p) => p !== undefined);
  if (!lastOrder && favProducts.length === 0) {
    return (
      <section className="mx-auto w-[min(1180px,100%-32px)] pb-14" aria-label="نقاط المذاق الملكي">
        <LoyaltyCard />
      </section>
    );
  }
  return (
    <section className="mx-auto w-[min(1180px,100%-32px)] space-y-6 pb-14">
      <div className="grid items-start gap-6 lg:grid-cols-2">
        {lastOrder && (
          <div className="rounded-[22px] border border-line bg-surface p-5 sm:p-6">
            <h3 className="font-display text-2xl text-deep dark:text-sand">🔁 اطلب تاني بضغطة</h3>
            <p className="mt-2 leading-8 text-muted">
              آخر طلب ليك <b dir="ltr">{lastOrder.number}</b> كان: {lastOrder.summary}
            </p>
            <p className="mt-1 font-bold">الإجمالي كان {money(lastOrder.total)}</p>
            <button type="button" onClick={reorder}
              className="mt-4 min-h-12 rounded-full bg-terra px-7 font-bold text-[#FFF7E8] transition hover:bg-brown active:scale-95">
              كرّر نفس الطلب
            </button>
          </div>
        )}
        <LoyaltyCard />
      </div>
      {favProducts.length > 0 && (
        <div>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <h3 className="font-display text-3xl text-deep dark:text-sand">❤ مفضلتك</h3>
            <Link href="/menu?cat=fav" className="min-h-11 font-bold text-terra underline-offset-4 hover:underline">شوفها في المنيو ←</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {favProducts.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </section>
  );
}
