"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { money, ORDER_STATUSES } from "@/lib/data";
import { useCart, type Order } from "@/lib/cart";

function TrackInner() {
  const params = useSearchParams();
  const { getOrder, saveOrder, updateOrder } = useCart();
  const [input, setInput] = useState(params.get("order") ?? "");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  const lookup = (raw: string) => {
    const found = getOrder(raw);
    if (found) { setOrder(found); setError(""); }
    else { setOrder(null); setError("ملقيناش طلب بالرقم ده على الجهاز ده. اتأكد من الرقم، أو جرّب طلب الديمو تحت."); }
  };

  useEffect(() => {
    const q = params.get("order");
    if (q) {
      const t = setTimeout(() => lookup(q), 300);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startDemo = () => {
    const demo: Order = {
      number: "AM-DEMO1", status: 0, createdAt: Date.now(), total: 405,
      summary: "فطير مشلتت بالسمن البلدي (الحجم العادي + عسل أسود) × ٢",
      name: "طلب تجريبي", fulfill: "delivery", demo: true,
    };
    saveOrder(demo);
    setInput(demo.number);
    setOrder(demo);
    setError("");
  };

  const advance = () => {
    if (!order) return;
    const next = Math.min(ORDER_STATUSES.length - 1, order.status + 1);
    updateOrder(order.number, next);
    setOrder({ ...order, status: next });
  };
  const reset = () => {
    if (!order) return;
    updateOrder(order.number, 0);
    setOrder({ ...order, status: 0 });
  };

  return (
    <section className="mx-auto w-[min(760px,100%-32px)] py-10">
      <h1 className="font-display text-4xl text-deep dark:text-sand sm:text-5xl">تتبع طلبك</h1>
      <p className="mt-2 text-muted">اكتب رقم الطلب اللي طلع لك بعد التأكيد، وهنوريك وصل لفين.</p>

      <form className="mt-6 flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); lookup(input); }}>
        <div className="flex-1">
          <label htmlFor="track-input" className="sr-only">رقم الطلب</label>
          <input id="track-input" value={input} onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="AM-12345678" dir="ltr" style={{ textAlign: "right" }}
            className="min-h-12 w-full rounded-full border border-line bg-surface px-5" />
        </div>
        <button type="submit" className="min-h-12 rounded-full bg-deep px-8 font-bold text-[#FFF3D6]">تتبع</button>
      </form>
      {error && <p className="mt-3 font-semibold text-[#A83226]" role="alert">{error}</p>}

      {!order && (
        <div className="mt-8 rounded-[18px] border border-line bg-surface p-6 text-center">
          <p className="font-display text-2xl">معندكش طلب لسه؟</p>
          <p className="mt-2 text-muted">شوف تجربة التتبع بطلب ديمو جاهز، أو اطلب من المنيو على طول.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={startDemo} className="min-h-11 rounded-full bg-terra px-6 font-bold text-[#FFF7E8]">جرّب طلب ديمو</button>
            <Link href="/menu" className="inline-flex min-h-11 items-center rounded-full border-2 border-brown px-6 font-bold text-deep dark:text-sand">تصفح المنيو</Link>
          </div>
        </div>
      )}

      {order && (
        <div className="mt-8 rounded-[18px] border border-line bg-surface p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl">طلب <span dir="ltr">{order.number}</span></h2>
            <p className="font-bold text-deep dark:text-sand">{money(order.total)}</p>
          </div>
          <p className="mt-1 text-sm text-muted">{order.summary}</p>
          <p className="text-sm text-muted">{order.fulfill === "delivery" ? "توصيل لحد الباب" : "استلام من الفرع"} — باسم {order.name}</p>

          <ol className="mt-8 grid grid-cols-4 gap-1" aria-label={`حالة الطلب: ${ORDER_STATUSES[order.status]}`}>
            {ORDER_STATUSES.map((s, i) => (
              <li key={s} className="relative text-center" aria-current={i === order.status ? "step" : undefined}>
                {i > 0 && <span aria-hidden="true" className={`absolute top-4 h-1 w-full ${i <= order.status ? "bg-terra" : "bg-line"}`} style={{ insetInlineStart: "-50%" }} />}
                <span className={`relative z-10 mx-auto grid h-9 w-9 place-items-center rounded-full border-2 font-bold ${i <= order.status ? "border-terra bg-terra text-white" : "border-line bg-bg text-muted"}`}>
                  {i < order.status ? "✓" : (i + 1).toLocaleString("ar-EG")}
                </span>
                <span className={`mt-2 block text-xs font-semibold sm:text-sm ${i === order.status ? "text-deep dark:text-sand" : "text-muted"}`}>{s}</span>
              </li>
            ))}
          </ol>

          <p className="mt-6 rounded-xl bg-cream px-4 py-3 text-center font-semibold text-[#6B3A2A]" aria-live="polite">
            {order.status === 0 && "طلبك اتستلم وبيتجهز يدخل الفرن."}
            {order.status === 1 && "طلبك في الفرن دلوقتي، ريحة الخبز وصلتنا."}
            {order.status === 2 && "طلبك خرج للتوصيل، خلي الموبايل جنبك."}
            {order.status === 3 && "طلبك اتسلم. بالهنا والشفا!"}
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {order.status < ORDER_STATUSES.length - 1 && (
              <button type="button" onClick={advance} className="min-h-11 rounded-full bg-deep px-6 font-bold text-[#FFF3D6]">
                محاكاة: تقدّم الحالة (ديمو)
              </button>
            )}
            {order.status > 0 && (
              <button type="button" onClick={reset} className="min-h-11 rounded-full border-2 border-brown px-6 font-bold text-deep dark:text-sand">
                إعادة المحاكاة من الأول
              </button>
            )}
          </div>
          <p className="mt-3 text-center text-xs text-muted">زر المحاكاة للتجربة فقط؛ في التشغيل الحقيقي الحالة بتتحدث من الفرن والسائق.</p>
        </div>
      )}
    </section>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<p className="py-14 text-center text-muted">بنحمّل صفحة التتبع…</p>}>
      <TrackInner />
    </Suspense>
  );
}
