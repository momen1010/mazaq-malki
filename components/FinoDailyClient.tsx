"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DELIVERY_FEE, money } from "@/lib/data";
import { arNum, errCls, inputCls, labelCls, validMobile, whatsappLink } from "@/lib/forms";
import { asset } from "@/lib/asset";

const DAYS = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
const DURATIONS = [
  { id: "1", name: "أسبوع واحد", weeks: 1 },
  { id: "2", name: "أسبوعين", weeks: 2 },
  { id: "4", name: "شهر (٤ أسابيع)", weeks: 4 },
];
const TIMES = ["٧:٠٠ صباحًا", "٨:٠٠ صباحًا", "١٢:٠٠ ظهرًا", "٥:٠٠ مساءً", "٨:٠٠ مساءً"];

export default function FinoDailyClient() {
  const [pieces, setPieces] = useState(10);
  const [days, setDays] = useState<string[]>(["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"]);
  const [time, setTime] = useState(TIMES[0]);
  const [duration, setDuration] = useState(DURATIONS[2]);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const deliveries = days.length * duration.weeks;
  const perDelivery = pieces * 2 + DELIVERY_FEE;
  const total = perDelivery * deliveries;
  const summary = useMemo(
    () => `${arNum(pieces)} فينو × ${arNum(days.length)} أيام في الأسبوع × ${duration.name}`,
    [pieces, days.length, duration],
  );

  const toggleDay = (d: string) =>
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (pieces < 5) errs.pieces = "أقل طلب فينو ٥ قطع.";
    if (days.length === 0) errs.days = "اختار يوم واحد على الأقل.";
    if (name.trim().length < 2) errs.name = "اكتب الاسم بالكامل.";
    if (!validMobile(mobile)) errs.mobile = "اكتب رقم موبايل مصري صحيح من ١١ رقم يبدأ بـ 01.";
    if (address.trim().length < 8) errs.address = "اكتب عنوان التوصيل بالتفصيل في مغاغة.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const text = [
      "اشتراك فينو يومي من موقع المذاق الملكي 🥖",
      `الاسم: ${name.trim()}`,
      `الموبايل: ${mobile.trim()}`,
      `العنوان بالتفصيل في مغاغة: ${address.trim()}`,
      `عدد القطع كل مرة: ${pieces} فينو (بـ٢ جنيه للقطعة = ${money(pieces * 2)})`,
      `الأيام: ${days.join("، ")}`,
      `وقت التوصيل: ${time}`,
      `المدة: ${duration.name} (${deliveries} مرة توصيل)`,
      `سعر المرة شامل رسوم التوصيل: ${money(perDelivery)}`,
      `إجمالي الاشتراك: ${money(total)}`,
      "الدفع: كاش أو فودافون كاش / إنستا باي — نتفق عليه واتساب.",
    ].join("\n");
    window.open(whatsappLink(text), "_blank", "noreferrer");
    setSent(true);
  }

  return (
    <section className="mx-auto w-[min(1180px,100%-32px)] py-10">
      <div className="grid items-center gap-6 md:grid-cols-2">
        <div>
          <h1 className="font-display text-4xl leading-tight text-deep dark:text-sand sm:text-5xl">🥖 اشتراك الفينو اليومي <span className="text-2xl text-terra sm:text-3xl">(اختياري)</span></h1>
          <p className="mt-3 text-lg leading-8 text-muted">
            فينو سخن بالسمسم يوصلك في مغاغة في معادك، من غير ما تطلب كل يوم.
            القطعة بـ٢ جنيه وأقل طلب ٥ قطع، وكل قطعة زيادة بسعرها.
          </p>
          <p className="mt-3 w-fit rounded-2xl bg-cream px-4 py-2.5 font-bold text-[#6B3A2A]">
            الاشتراك اختياري تمامًا — الشراء مرة واحدة متاح عادي من غير أي اشتراك.{" "}
            <Link href="/product/fino" className="underline underline-offset-4">اطلب فينو مرة واحدة ←</Link>
          </p>
          <ul className="mt-4 space-y-1.5 font-semibold text-[#6B3A2A] dark:text-sand">
            <li>✦ اختار القطع والأيام والوقت مرة واحدة</li>
            <li>✦ رسوم التوصيل ١٥ جنيه لكل مرة، وبدون حد أدنى</li>
            <li>✦ التأكيد والدفع واتساب: كاش أو فودافون كاش / إنستا باي</li>
          </ul>
        </div>
        <Image src={asset("/images/fino.jpg")} alt="فينو بالسمسم طازج" width={1000} height={750} priority
          sizes="(max-width: 768px) 100vw, 540px" className="aspect-[4/3] w-full rounded-[28px] object-cover shadow-lg" />
      </div>

      <form onSubmit={submit} noValidate className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <fieldset className="rounded-[18px] border border-line bg-surface p-5">
            <legend className="px-2 font-display text-2xl">اشتراكك</legend>
            <label className={labelCls} htmlFor="fino-pieces">عدد قطع الفينو كل مرة (أقل حاجة ٥)</label>
            <div className="flex items-center gap-3">
              <button type="button" aria-label="زيادة القطع" onClick={() => setPieces((p) => Math.min(200, p + 1))}
                className="grid h-12 w-12 place-items-center rounded-full border border-line text-xl font-bold">+</button>
              <input id="fino-pieces" type="number" min={5} max={200} value={pieces}
                onChange={(e) => setPieces(Math.max(0, Number(e.target.value) || 0))}
                className="min-h-12 w-28 rounded-xl border border-line bg-surface px-3 text-center text-lg font-bold" />
              <button type="button" aria-label="تقليل القطع" onClick={() => setPieces((p) => Math.max(5, p - 1))} disabled={pieces <= 5}
                className="grid h-12 w-12 place-items-center rounded-full border border-line text-xl font-bold disabled:opacity-35">−</button>
              <p className="font-semibold text-muted">= {money(Math.max(5, pieces) * 2)} للمرة</p>
            </div>
            {errors.pieces && <p className={errCls}>{errors.pieces}</p>}

            <p className={`${labelCls} mt-6`}>أيام التوصيل</p>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <button key={d} type="button" aria-pressed={days.includes(d)} onClick={() => toggleDay(d)}
                  className={`min-h-11 rounded-full border px-4 font-semibold ${days.includes(d) ? "border-deep bg-deep text-[#FFF3D6]" : "border-line bg-surface"}`}>
                  {d}
                </button>
              ))}
              <button type="button" onClick={() => setDays(DAYS)}
                className="min-h-11 rounded-full border border-dashed border-terra px-4 font-semibold text-terra">كل يوم</button>
            </div>
            {errors.days && <p className={errCls}>{errors.days}</p>}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="fino-time">وقت التوصيل</label>
                <select id="fino-time" className={inputCls} value={time} onChange={(e) => setTime(e.target.value)}>
                  {TIMES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls} htmlFor="fino-duration">مدة الاشتراك</label>
                <select id="fino-duration" className={inputCls} value={duration.id}
                  onChange={(e) => setDuration(DURATIONS.find((d) => d.id === e.target.value) ?? DURATIONS[0])}>
                  {DURATIONS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            </div>
          </fieldset>

          <fieldset className="rounded-[18px] border border-line bg-surface p-5">
            <legend className="px-2 font-display text-2xl">بيانات التوصيل في مغاغة</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="fino-name">الاسم بالكامل</label>
                <input id="fino-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: أحمد محمود" autoComplete="name" />
                {errors.name && <p className={errCls}>{errors.name}</p>}
              </div>
              <div>
                <label className={labelCls} htmlFor="fino-mobile">رقم الموبايل</label>
                <input id="fino-mobile" className={inputCls} value={mobile} inputMode="numeric" dir="ltr" style={{ textAlign: "right" }}
                  onChange={(e) => setMobile(e.target.value.replace(/[^\d]/g, "").slice(0, 11))} placeholder="01xxxxxxxxx" autoComplete="tel" />
                {errors.mobile && <p className={errCls}>{errors.mobile}</p>}
              </div>
            </div>
            <div className="mt-4">
              <label className={labelCls} htmlFor="fino-address">عنوانك بالتفصيل في مغاغة *</label>
              <textarea id="fino-address" className={`${inputCls} min-h-24 py-3`} value={address} onChange={(e) => setAddress(e.target.value)}
                placeholder="شارع...، بجوار...، عمارة...، الدور...، شقة..." autoComplete="street-address" />
              {errors.address && <p className={errCls}>{errors.address}</p>}
            </div>
          </fieldset>
        </div>

        <aside className="rounded-[18px] border border-terra bg-cream p-5" aria-label="ملخص الاشتراك">
          <h2 className="font-display text-2xl text-deep">ملخص الاشتراك</h2>
          <p className="mt-2 font-semibold text-[#6B3A2A]">{summary} — الساعة {time}</p>
          <dl className="mt-4 space-y-2 text-[#6B3A2A]">
            <div className="flex justify-between"><dt>الفينو كل مرة</dt><dd>{money(Math.max(5, pieces) * 2)}</dd></div>
            <div className="flex justify-between"><dt>رسوم التوصيل كل مرة</dt><dd>{money(DELIVERY_FEE)}</dd></div>
            <div className="flex justify-between"><dt>سعر المرة</dt><dd className="font-bold">{money(perDelivery)}</dd></div>
            <div className="flex justify-between"><dt>عدد مرات التوصيل</dt><dd>{arNum(deliveries)} مرة</dd></div>
            <div className="flex justify-between border-t border-terra/40 pt-3 text-lg font-bold text-deep"><dt>إجمالي الاشتراك</dt><dd>{money(total)}</dd></div>
          </dl>
          <button type="submit" className="mt-5 min-h-12 w-full rounded-full bg-[#4C6B2F] font-bold text-white active:scale-[.98]">
            ابعت الاشتراك واتساب
          </button>
          {sent && <p className="mt-3 text-center font-semibold text-[#4C6B2F]">فتحنا لك واتساب برسالة الاشتراك جاهزة ✓</p>}
          <p className="mt-3 text-center text-xs text-muted">تقدر توقف أو تعدّل الاشتراك أي وقت برسالة واتساب.</p>
        </aside>
      </form>
    </section>
  );
}
