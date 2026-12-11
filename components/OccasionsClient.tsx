"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { byId, money } from "@/lib/data";
import { useCart } from "@/lib/cart";
import { arNum, errCls, inputCls, labelCls, todayISO, validMobile, whatsappLink } from "@/lib/forms";
import { asset } from "@/lib/asset";

const PACKAGES = [
  {
    id: "birthday", icon: "🎂", title: "باقة عيد الميلاد", img: "/images/torte.jpg", alt: "تورتة عيد ميلاد بالكريمة والفواكه",
    desc: "تورتة كاملة وجاتوه للضيوف، والكتابة على التورتة من عندنا.",
    items: [{ id: "torte", qty: 1 }, { id: "gateaux-choco", qty: 6 }, { id: "gateaux-fruit", qty: 6 }],
  },
  {
    id: "sebou", icon: "👶", title: "باقة السبوع", img: "/images/baqsamat.jpg", alt: "بقسماط بالسمسم",
    desc: "بقسماط ومنين وحلويات شرقية لضيوف السبوع، بكميات تكفي العيلة.",
    items: [{ id: "baqsamat", qty: 2 }, { id: "menin-agwa", qty: 2 }, { id: "menin-plain", qty: 1 }, { id: "basbousa", qty: 1 }],
  },
  {
    id: "wedding", icon: "💍", title: "باقة الفرح والخطوبة", img: "/images/gateaux-fruit.jpg", alt: "جاتوه فواكه بالكريمة",
    desc: "تورتة احتفالية وجاتوه وحلويات فاخرة تليق بليلة العمر.",
    items: [{ id: "torte", qty: 1 }, { id: "gateaux-choco", qty: 12 }, { id: "gateaux-fruit", qty: 12 }, { id: "kunafa", qty: 1 }, { id: "honey-nuts", qty: 1 }],
  },
];
const packageTotal = (items: { id: string; qty: number }[]) =>
  items.reduce((s, i) => s + (byId(i.id)?.price ?? 0) * i.qty, 0);

const TYPES = ["عيد ميلاد", "سبوع", "فرح", "خطوبة", "عزومة عائلية", "مناسبة تانية"];

export default function OccasionsClient() {
  const { addMany, setOpen } = useCart();
  const [type, setType] = useState(TYPES[0]);
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(20);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [added, setAdded] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!date) errs.date = "اختار تاريخ المناسبة.";
    else if (date < todayISO()) errs.date = "تاريخ المناسبة لازم يكون من النهاردة أو بعده.";
    if (guests < 1) errs.guests = "اكتب عدد الضيوف التقريبي.";
    if (name.trim().length < 2) errs.name = "اكتب الاسم بالكامل.";
    if (!validMobile(mobile)) errs.mobile = "اكتب رقم موبايل مصري صحيح من ١١ رقم يبدأ بـ 01.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const text = [
      "حجز مناسبة من موقع المذاق الملكي 🎉",
      `نوع المناسبة: ${type}`,
      `التاريخ: ${date}`,
      `عدد الضيوف التقريبي: ${guests}`,
      `الاسم: ${name.trim()}`,
      `الموبايل: ${mobile.trim()}`,
      notes.trim() ? `ملاحظات: ${notes.trim()}` : "بدون ملاحظات إضافية",
      "عايز أعرف الباقات المناسبة والأسعار، والتوصيل أو الاستلام داخل مغاغة.",
    ].join("\n");
    window.open(whatsappLink(text), "_blank", "noreferrer");
    setSent(true);
  }

  return (
    <section className="mx-auto w-[min(1180px,100%-32px)] py-10">
      <h1 className="font-display text-4xl leading-tight text-deep dark:text-sand sm:text-5xl">🎉 حجز المناسبات</h1>
      <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">
        عيد ميلاد، سبوع، فرح أو خطوبة في مغاغة؟ اختار باقة جاهزة وضيفها للسلة، أو احجز تاريخك وسيب الباقي على الفرن.
      </p>
      <p className="mt-4 w-fit rounded-full bg-cream px-4 py-2 font-semibold text-[#6B3A2A]">
        عايز تورتة على ذوقك بالحجم والنكهة والكتابة؟ <Link href="/cake-designer" className="font-bold text-terra underline-offset-4 hover:underline">صمّم تورتتك من هنا 🎂</Link>
      </p>

      <h2 className="mt-10 font-display text-3xl text-deep dark:text-sand">باقات جاهزة</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {PACKAGES.map((pkg) => (
          <article key={pkg.id} className="flex flex-col overflow-hidden rounded-[20px] border border-terra/60 bg-surface shadow-[0_6px_18px_rgba(137,78,64,.08)]">
            <Image src={asset(pkg.img)} alt={pkg.alt} width={800} height={600}
              sizes="(max-width: 768px) 100vw, 360px" className="aspect-[16/10] w-full object-cover" />
            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-display text-2xl">{pkg.icon} {pkg.title}</h3>
              <p className="mt-1 text-sm leading-7 text-muted">{pkg.desc}</p>
              <ul className="mt-3 flex-1 space-y-1.5 text-sm">
                {pkg.items.map((i) => (
                  <li key={i.id} className="flex justify-between gap-2">
                    <span>{byId(i.id)?.name} × {arNum(i.qty)}</span>
                    <b>{money((byId(i.id)?.price ?? 0) * i.qty)}</b>
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex justify-between border-t border-line pt-3 text-lg font-bold">
                <span>تبدأ من</span><span className="text-deep dark:text-sand">{money(packageTotal(pkg.items))}</span>
              </p>
              <button type="button"
                onClick={() => { addMany(pkg.items); setAdded(pkg.title); setOpen(true); }}
                className="mt-3 min-h-12 rounded-full bg-terra font-bold text-[#FFF7E8] transition hover:bg-brown active:scale-[.98]">
                ضيف الباقة للسلة
              </button>
            </div>
          </article>
        ))}
      </div>
      {added && <p className="mt-3 font-semibold text-[#4C6B2F]" aria-live="polite">اتضافت {added} للسلة ✓</p>}

      <form onSubmit={submit} noValidate className="mt-12 rounded-[22px] border border-terra bg-cream p-5 sm:p-7">
        <h2 className="font-display text-3xl text-deep">احجز تاريخ مناسبتك</h2>
        <p className="mt-1 leading-7 text-[#6B3A2A]">املا البيانات وابعتها واتساب، وهنأكد لك الحجز والأسعار والكمية المناسبة لعدد ضيوفك.</p>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="نوع المناسبة">
          {TYPES.map((t) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}
              className={`min-h-11 rounded-full border px-4 font-semibold ${type === t ? "border-deep bg-deep text-[#FFF3D6]" : "border-line bg-surface"}`}>
              {t}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelCls} htmlFor="occ-date">تاريخ المناسبة *</label>
            <input id="occ-date" type="date" min={todayISO()} className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
            {errors.date && <p className={errCls}>{errors.date}</p>}
          </div>
          <div>
            <label className={labelCls} htmlFor="occ-guests">عدد الضيوف التقريبي</label>
            <input id="occ-guests" type="number" min={1} max={1000} className={inputCls} value={guests}
              onChange={(e) => setGuests(Math.max(0, Number(e.target.value) || 0))} />
            {errors.guests && <p className={errCls}>{errors.guests}</p>}
          </div>
          <div>
            <label className={labelCls} htmlFor="occ-name">الاسم بالكامل</label>
            <input id="occ-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: أحمد محمود" autoComplete="name" />
            {errors.name && <p className={errCls}>{errors.name}</p>}
          </div>
          <div>
            <label className={labelCls} htmlFor="occ-mobile">رقم الموبايل</label>
            <input id="occ-mobile" className={inputCls} value={mobile} inputMode="numeric" dir="ltr" style={{ textAlign: "right" }}
              onChange={(e) => setMobile(e.target.value.replace(/[^\d]/g, "").slice(0, 11))} placeholder="01xxxxxxxxx" autoComplete="tel" />
            {errors.mobile && <p className={errCls}>{errors.mobile}</p>}
          </div>
        </div>
        <div className="mt-4">
          <label className={labelCls} htmlFor="occ-notes">ملاحظاتك (اختياري)</label>
          <textarea id="occ-notes" className={`${inputCls} min-h-24 py-3`} value={notes} onChange={(e) => setNotes(e.target.value)}
            placeholder="مثال: عايز تورتة شوكولاتة مكتوب عليها اسم العريس والعروسة، والتوصيل لقاعة في مغاغة الساعة ٧ مساءً" />
        </div>
        <button type="submit" className="mt-5 min-h-12 rounded-full bg-[#4C6B2F] px-8 font-bold text-white active:scale-[.98]">
          ابعت طلب الحجز واتساب
        </button>
        {sent && <p className="mt-3 font-semibold text-[#4C6B2F]">فتحنا لك واتساب بطلب الحجز جاهز ✓</p>}
      </form>
    </section>
  );
}
