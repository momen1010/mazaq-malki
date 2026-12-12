"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { byId, DELIVERY_CITY, money, PAYMENT_PHONE, SIZES, WHATSAPP_NUMBER } from "@/lib/data";
import { useCart, type Order } from "@/lib/cart";
import { recordOrder, type NewOrder } from "@/lib/orders";

const inputCls = "min-h-[52px] w-full min-w-0 rounded-xl border border-line bg-surface px-4 text-base";
const fieldsetCls = "min-w-0 rounded-[18px] border border-line bg-surface p-4 sm:p-5";
const choiceCls = (active: boolean) => `flex min-h-[52px] cursor-pointer items-center justify-center rounded-2xl border px-4 text-center font-semibold ${active ? "border-deep bg-deep text-[#FFF3D6]" : "border-line bg-surface"}`;
const labelCls = "mb-1.5 block font-semibold";

export default function CheckoutPage() {
  const { items, subtotal, fee, clear, saveOrder, stamps, rewardAvailable } = useCart();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [fulfill, setFulfill] = useState<"delivery" | "pickup">("delivery");
  const [time, setTime] = useState("asap");
  const [pay, setPay] = useState<"cash" | "vodafone" | "instapay">("cash");
  const [phoneCopied, setPhoneCopied] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<{ order: Order; whatsapp: string; text: string; rewardUsed: boolean; stampsAfter: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveUncertain, setSaveUncertain] = useState(false);
  const [pending, setPending] = useState<{ payload: NewOrder; text: string; rewardUsed: boolean } | null>(null);

  const rewardUsed = fulfill === "delivery" && rewardAvailable;
  const deliveryFee = fulfill === "delivery" ? fee : 0;
  const total = subtotal + deliveryFee;
  const lines = useMemo(() => items.map((i) => {
    const p = byId(i.id);
    const sizeName = SIZES.find((s) => s.id === i.size)?.name ?? "";
    return { ...i, label: `${p?.name ?? i.id} (${p?.perPiece ? "بالقطعة" : sizeName}) × ${i.qty}` };
  }), [items]);

  function buildPayload(number: string, timeLabel: string): NewOrder {
    return {
      number,
      name: name.trim(),
      mobile: mobile.trim(),
      fulfill,
      address: fulfill === "delivery" ? address.trim() : "",
      time: timeLabel,
      pay,
      items: lines.map((l) => ({ id: l.id, label: l.label, qty: l.qty, unit: l.unit })),
      subtotal,
      deliveryFee,
      rewardUsed,
      total,
    };
  }

  async function persist(payload: NewOrder, text: string, attempt: number) {
    setSaving(true);
    setSaveError(null);
    setSaveUncertain(false);
    const res = await recordOrder(payload, attempt);
    setSaving(false);
    if (!res.ok) {
      setPending({ payload, text, rewardUsed });
      setSaveError(res.error);
      setSaveUncertain(res.uncertain);
      return;
    }
    const order: Order = {
      number: payload.number,
      status: 0,
      createdAt: Date.now(),
      total,
      summary: lines.map((l) => l.label).join("، "),
      name: payload.name,
      fulfill,
      items: items.map((i) => ({ ...i })),
      ...(rewardUsed ? { freeDelivery: "stamps" as const } : {}),
    };
    saveOrder(order, { rewardUsed });
    setPending(null);
    setDone({ order, rewardUsed, stampsAfter: rewardUsed ? 0 : Math.min(5, stamps + 1), text, whatsapp: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}` });
    clear();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = "اكتب الاسم بالكامل.";
    if (!/^01[0125]\d{8}$/.test(mobile.trim())) errs.mobile = "اكتب رقم موبايل مصري صحيح من ١١ رقم يبدأ بـ 01.";
    if (fulfill === "delivery" && address.trim().length < 8) errs.address = "اكتب عنوان التوصيل بالتفصيل.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const first = errs.name ? "co-name" : errs.mobile ? "co-mobile" : "co-address";
      document.getElementById(first)?.focus({ preventScroll: false });
      document.getElementById(first)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (pending) {
      await persist(pending.payload, pending.text, 2);
      return;
    }

    const number = `AM-${Math.floor(10000000 + Math.random() * 89999999)}`;
    const timeLabel = time === "asap" ? "في أقرب وقت" : time;
    const text = [
      `طلب جديد من موقع المذاق الملكي`,
      `رقم الطلب: ${number}`,
      `الاسم: ${name.trim()}`,
      `الموبايل: ${mobile.trim()}`,
      fulfill === "delivery" ? `توصيل داخل ${DELIVERY_CITY} — العنوان بالتفصيل: ${address.trim()}` : `استلام من الفرع في ${DELIVERY_CITY}`,
      `الوقت: ${timeLabel}`,
      `الدفع: ${pay === "cash" ? "كاش عند الاستلام" : pay === "vodafone" ? `فودافون كاش على ${PAYMENT_PHONE}` : `إنستا باي على ${PAYMENT_PHONE}`}`,
      "الأصناف:",
      ...lines.map((l) => `- ${l.label} = ${money(l.unit * l.qty)}`),
      `المجموع الفرعي: ${money(subtotal)}`,
      ...(fulfill === "delivery" ? [rewardUsed ? "رسوم التوصيل: مجاني (مكافأة نقاط المذاق الملكي 👑)" : `رسوم التوصيل: ${money(fee)}`] : []),
      `الإجمالي: ${money(total)}`,
    ].join("\n");

    await persist(buildPayload(number, timeLabel), text, 1);
  }

  if (done) {
    return (
      <section className="mx-auto w-[min(760px,100%-32px)] py-12 text-center">
        <p className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-cream text-3xl" aria-hidden="true">✓</p>
        <h1 className="font-display mt-4 text-4xl text-deep dark:text-sand">طلبك اتستلم يا {done.order.name}</h1>
        <p className="mt-3 text-lg">رقم الطلب <b dir="ltr" className="text-deep dark:text-sand">{done.order.number}</b> — الإجمالي {money(done.order.total)}</p>
        <p className="mx-auto mt-3 max-w-xl rounded-2xl border border-line bg-surface p-4 text-muted">
          خطوة أخيرة: ابعت الطلب واتساب من الزر اللي تحت عشان يوصل للفرن على طول، وتابع حالته برقم الطلب. لو اخترت فودافون كاش أو إنستا باي، حوّل الإجمالي على الرقم اللي في رسالة الطلب.
        </p>
        <p className="mx-auto mt-4 max-w-xl rounded-2xl border border-terra bg-cream p-4 font-semibold text-[#6B3A2A]">
          {done.rewardUsed
              ? "👑 استخدمت مكافأة نقاط المذاق الملكي والتوصيل كان مجانًا. بطاقة أختامك بدأت من جديد."
              : done.stampsAfter >= 5
              ? "👑 كملت ٥ أختام في نقاط المذاق الملكي! التوصيل مجانًا في طلبك الجاي داخل مغاغة."
              : `👑 اتضاف ختم لبطاقة نقاط المذاق الملكي — بقى عندك ${done.stampsAfter.toLocaleString("ar-EG")} من ٥ أختام.`}
        </p>
        <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <a href={done.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#4C6B2F] px-7 font-bold text-white">إرسال الطلب واتساب</a>
          <button type="button" onClick={async () => { await navigator.clipboard.writeText(done.text); setCopied(true); }}
            className="min-h-[52px] rounded-full border-2 border-brown px-7 font-bold text-deep dark:text-sand">
            {copied ? "اتنسخ ✓" : "نسخ نص الطلب"}
          </button>
          <Link href={`/track?order=${done.order.number}`} className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-deep px-7 font-bold text-[#FFF3D6]">تتبع الطلب</Link>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto w-[min(760px,100%-32px)] py-14 text-center">
        <h1 className="font-display text-4xl text-deep dark:text-sand">السلة فاضية</h1>
        <p className="mt-3 text-muted">ضيف أصناف من المنيو الأول وبعدين ارجع كمّل الطلب.</p>
        <Link href="/menu" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-deep px-7 font-bold text-[#FFF3D6]">تصفح المنيو</Link>
      </section>
    );
  }

  return (
    <section className="mx-auto w-[min(1180px,100%-24px)] pb-32 pt-6 sm:w-[min(1180px,100%-32px)] sm:py-10 lg:pb-10">
      <h1 className="font-display text-[34px] leading-tight text-deep dark:text-sand sm:text-5xl">إتمام الطلب</h1>
      <p className="mt-3 max-w-2xl rounded-2xl border border-terra bg-cream px-4 py-3 font-semibold text-[#6B3A2A]">
        التوصيل داخل مغاغة فقط وبدون حد أدنى للطلب. الطلب بيتبعت واتساب، والدفع كاش عند الاستلام أو تحويل فودافون كاش / إنستا باي.
      </p>

      <form onSubmit={submit} noValidate className="mt-6 grid min-w-0 items-start gap-5 sm:mt-8 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-5 sm:space-y-6">
          <fieldset className={fieldsetCls}>
            <legend className="px-2 font-display text-2xl">بياناتك</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-name" className={labelCls}>الاسم بالكامل</label>
                <input id="co-name" maxLength={60} className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="مثال: أحمد محمود" />
                {errors.name && <p className="mt-1 text-sm font-semibold text-[#A83226]">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="co-mobile" className={labelCls}>رقم الموبايل</label>
                <input id="co-mobile" maxLength={11} className={inputCls} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/[^\d]/g, "").slice(0, 11))}
                  inputMode="numeric" autoComplete="tel" placeholder="01xxxxxxxxx" dir="ltr" style={{ textAlign: "right" }} />
                {errors.mobile && <p className="mt-1 text-sm font-semibold text-[#A83226]">{errors.mobile}</p>}
              </div>
            </div>
          </fieldset>

          <fieldset className={fieldsetCls}>
            <legend className="px-2 font-display text-2xl">التوصيل ولا الاستلام؟</legend>
            <div className="grid grid-cols-2 gap-2 sm:gap-3" role="group" aria-label="طريقة الاستلام">
              {([["delivery", "توصيل لحد الباب"], ["pickup", "استلام من الفرع"]] as const).map(([v, label]) => (
                <label key={v} className={choiceCls(fulfill === v)}>
                  <input type="radio" name="fulfill" className="sr-only" checked={fulfill === v} onChange={() => setFulfill(v)} />{label}
                </label>
              ))}
            </div>
            {fulfill === "delivery" ? (
              <div className="mt-4">
                <p className="rounded-xl bg-cream px-4 py-3 font-semibold text-[#6B3A2A]">{rewardAvailable ? "🎉 مكافأة أختامك جاهزة: التوصيل مجانًا في الطلب ده داخل مغاغة." : `التوصيل داخل ${DELIVERY_CITY} فقط، برسوم ثابتة ${money(fee)} وبدون حد أدنى للطلب.`}</p>
                <div className="mt-4">
                  <label htmlFor="co-address" className={labelCls}>عنوانك بالتفصيل في {DELIVERY_CITY} *</label>
                  <textarea id="co-address" maxLength={300} className={`${inputCls} min-h-24 py-3`} value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" required
                    placeholder="مثال: شارع الجمهورية، بجوار صيدلية...، عمارة رقم...، الدور...، شقة...، وأقرب علامة مميزة" />
                  {errors.address && <p className="mt-1 text-sm font-semibold text-[#A83226]">{errors.address}</p>}
                </div>
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-cream px-4 py-3 font-semibold text-[#6B3A2A]">
                الاستلام من الفرع في {DELIVERY_CITY} — من غير رسوم توصيل.
              </p>
            )}
            <div className="mt-4">
              <label htmlFor="co-time" className={labelCls}>{fulfill === "delivery" ? "وقت التوصيل" : "وقت الاستلام"}</label>
              <select id="co-time" className={inputCls} value={time} onChange={(e) => setTime(e.target.value)}>
                <option value="asap">في أقرب وقت (حوالي ٤٥ دقيقة)</option>
                <option value="بعد ساعة">بعد ساعة</option>
                <option value="بعد ساعتين">بعد ساعتين</option>
                <option value="الساعة ٥ مساءً">الساعة ٥ مساءً</option>
                <option value="الساعة ٨ مساءً">الساعة ٨ مساءً</option>
              </select>
            </div>
          </fieldset>

          <fieldset className={fieldsetCls}>
            <legend className="px-2 font-display text-2xl">طريقة الدفع</legend>
            <div className="grid grid-cols-1 gap-2 min-[430px]:grid-cols-3 sm:gap-3">
              {([["cash", "كاش عند الاستلام"], ["vodafone", "فودافون كاش"], ["instapay", "إنستا باي"]] as const).map(([v, label]) => (
                <label key={v} className={choiceCls(pay === v)}>
                  <input type="radio" name="pay" className="sr-only" checked={pay === v} onChange={() => setPay(v)} />{label}
                </label>
              ))}
            </div>
            {pay !== "cash" && (
              <div className="mt-4 rounded-2xl border border-terra bg-cream p-4">
                <p className="font-semibold text-[#6B3A2A]">حوّل الإجمالي ({money(total)}) على {pay === "vodafone" ? "فودافون كاش" : "إنستا باي"} على الرقم ده، وبعدين أكّد الطلب وابعه واتساب:</p>
                <div className="mt-3 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <span dir="ltr" className="rounded-xl bg-surface px-4 py-3 text-center text-xl font-bold tracking-wider text-deep">{PAYMENT_PHONE}</span>
                  <button type="button" onClick={async () => { await navigator.clipboard.writeText(PAYMENT_PHONE); setPhoneCopied(true); }}
                    className="min-h-[52px] rounded-full bg-deep px-5 font-bold text-[#FFF3D6]">{phoneCopied ? "اتنسخ الرقم ✓" : "نسخ الرقم"}</button>
                </div>
              </div>
            )}
          </fieldset>
        </div>

        <aside className="min-w-0 rounded-[18px] border border-line bg-surface p-4 sm:p-5 lg:sticky lg:top-32" aria-label="ملخص الطلب">
          <h2 className="font-display text-2xl">ملخص الطلب</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-3"><span className="min-w-0 break-words leading-6">{l.label}</span><b className="flex-none whitespace-nowrap">{money(l.unit * l.qty)}</b></li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt>المجموع الفرعي</dt><dd>{money(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>رسوم التوصيل داخل مغاغة</dt><dd>{fulfill === "delivery" ? (fee === 0 ? "مجاني 👑" : money(fee)) : "بدون رسوم"}</dd></div>
            <div className="flex justify-between text-lg font-bold"><dt>الإجمالي</dt><dd>{money(total)}</dd></div>
          </dl>
          {saveError ? (
            <div className="mt-5 rounded-2xl border border-[#B4553F] bg-[#FBEDE8] p-4 text-[#7A2F1D]">
              <p className="font-bold">{saveUncertain ? "مش متأكدين إن الطلب وصل" : "الطلب مأوصلش للسيرفر"}</p>
              <p className="mt-1 text-sm leading-6">
                {saveUncertain
                  ? `${saveError}. سلة الطلب زي ما هي. الأضمن إنك تبعت الطلب واتساب من الزر اللي تحت — أو جرّب تاني مرة واحدة بس.`
                  : `${saveError}. سلة الطلب زي ما هي — جرّب تاني، أو ابعت الطلب واتساب من الزر اللي تحت.`}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {saveUncertain ? null : (
                  <button type="submit" disabled={saving} className="min-h-11 rounded-full bg-deep px-5 font-bold text-[#FFF3D6] disabled:opacity-60">
                    {saving ? "بنحاول تاني…" : "جرّب تاني"}
                  </button>
                )}
                {pending ? (
                  <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(pending.text)}`} target="_blank" rel="noreferrer"
                     className="inline-flex min-h-11 items-center rounded-full border-2 border-[#4C6B2F] px-5 font-bold text-[#4C6B2F]">
                    ابعت الطلب واتساب
                  </a>
                ) : null}
              </div>
            </div>
          ) : (
            <button type="submit" disabled={saving} className="mt-5 hidden min-h-[52px] w-full rounded-full bg-deep text-base font-bold text-[#FFF3D6] active:scale-[.98] disabled:opacity-60 lg:block">
              {saving ? "بنسجّل الطلب…" : "تأكيد الطلب"}
            </button>
          )}
          <p className="mt-3 text-center text-xs text-muted">بالتأكيد هيتولد رقم طلب ورسالة واتساب جاهزة للإرسال على رقم الفرن.</p>
        </aside>

        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 pt-3 shadow-[0_-8px_24px_rgba(62,36,27,0.12)] backdrop-blur lg:hidden" style={{ paddingBottom: "calc(12px + env(safe-area-inset-bottom))" }}>
          <div className="mx-auto flex w-[min(560px,100%)] items-center gap-3">
            <div className="flex-none leading-tight">
              <span className="block text-xs font-semibold text-muted">الإجمالي</span>
              <b className="text-lg text-deep dark:text-sand">{money(total)}</b>
            </div>
            <button type="submit" disabled={saving} className="min-h-[52px] min-w-0 flex-1 rounded-full bg-deep px-4 text-base font-bold text-[#FFF3D6] active:scale-[.98] disabled:opacity-60">
              {saving ? "بنسجّل الطلب…" : saveUncertain ? "ابعت الطلب واتساب" : saveError ? "جرّب تاني" : "تأكيد الطلب وإرساله واتساب"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
