"use client";
import { useMemo, useState } from "react";
import { money } from "@/lib/data";
import { errCls, inputCls, labelCls, todayISO, validMobile, whatsappLink } from "@/lib/forms";

const SIZES = [
  { id: "s", name: "صغيرة — قطر ١٨ سم (٦ أفراد)", delta: -120, scale: 0.82 },
  { id: "m", name: "وسط — قطر ٢٤ سم (١٢ فرد)", delta: 0, scale: 1 },
  { id: "l", name: "كبيرة — قطر ٣٠ سم (٢٠ فرد)", delta: 220, scale: 1.14 },
  { id: "xl", name: "دورين — للمناسبات الكبيرة", delta: 550, scale: 1.2 },
];
const FLAVORS = [
  { id: "vanilla", name: "فانيليا وكريمة", delta: 0, body: "#F3E2B8", top: "#FFF6DE", accent: "#C37960" },
  { id: "choco", name: "شوكولاتة وجناش", delta: 60, body: "#6B3A2A", top: "#4A2418", accent: "#EFD7A7" },
  { id: "fruit", name: "فواكه موسمية", delta: 80, body: "#F7E7C3", top: "#FFF9EA", accent: "#B23A48" },
  { id: "redvelvet", name: "ريد فيلفيت", delta: 100, body: "#8E2F38", top: "#FFF1E6", accent: "#8E2F38" },
  { id: "pistachio", name: "فستق حلبي", delta: 150, body: "#DCE5C3", top: "#F4F7E6", accent: "#5C7434" },
];
const FILLINGS = [
  { id: "cream", name: "كريمة طازجة", delta: 0 },
  { id: "choco", name: "موس شوكولاتة", delta: 50 },
  { id: "fruit", name: "فواكه وقطع فراولة", delta: 70 },
  { id: "nuts", name: "مكسرات محمّصة", delta: 90 },
  { id: "caramel", name: "كراميل ولوتس", delta: 80 },
];
const TOPPINGS = [
  { id: "candles", name: "شموع عيد ميلاد", price: 30 },
  { id: "topper", name: "توبّر باسم صاحب المناسبة", price: 60 },
  { id: "flowers", name: "ورد طبيعي", price: 120 },
  { id: "photo", name: "صورة مطبوعة على التورتة", price: 100 },
];
const BASE = 450;

function CakePreview({ flavor, size, writing, toppings }: {
  flavor: typeof FLAVORS[number]; size: typeof SIZES[number]; writing: string; toppings: string[];
}) {
  const tiers = size.id === "xl" ? [0.62, 0.86] : [0.86];
  return (
    <svg viewBox="0 0 360 320" role="img" aria-label={`معاينة تورتة ${flavor.name}`}
      className="mx-auto w-full max-w-[380px]" style={{ transform: `scale(${size.scale})` }}>
      <ellipse cx="180" cy="292" rx="140" ry="14" fill="#894E40" opacity="0.25" />
      <rect x="70" y="278" width="220" height="10" rx="5" fill="#9C634F" />
      <rect x="168" y="288" width="24" height="16" fill="#894E40" />
      {tiers.map((w, ti) => {
        const width = 260 * w;
        const x = 180 - width / 2;
        const y = 278 - (tiers.length - ti) * 72;
        return (
          <g key={ti}>
            <rect x={x} y={y} width={width} height="72" rx="14" fill={flavor.body} stroke="#894E40" strokeOpacity="0.25" />
            <path d={`M ${x} ${y + 14} q ${width / 8} 18 ${width / 4} 0 t ${width / 4} 0 t ${width / 4} 0 t ${width / 4} 0 L ${x + width} ${y} L ${x} ${y} Z`} fill={flavor.top} />
            {Array.from({ length: 7 }).map((_, i) => (
              <circle key={i} cx={x + 22 + i * ((width - 44) / 6)} cy={y + 8} r="7" fill={flavor.accent} />
            ))}
          </g>
        );
      })}
      {toppings.includes("flowers") && (
        <g fontSize="24"><text x="96" y="120">🌸</text><text x="238" y="112">🌹</text></g>
      )}
      {toppings.includes("candles") && (
        <g stroke="#C37960" strokeWidth="4" strokeLinecap="round">
          <line x1="150" y1="118" x2="150" y2="88" /><line x1="180" y1="114" x2="180" y2="80" /><line x1="210" y1="118" x2="210" y2="88" />
          <circle cx="150" cy="82" r="6" fill="#F2B134" stroke="none" />
          <circle cx="180" cy="74" r="6" fill="#F2B134" stroke="none" />
          <circle cx="210" cy="82" r="6" fill="#F2B134" stroke="none" />
        </g>
      )}
      {toppings.includes("topper") && <text x="180" y="70" textAnchor="middle" fontSize="26">👑</text>}
      {writing.trim() && (
        <text x="180" y={size.id === "xl" ? 248 : 246} textAnchor="middle" fontSize="21" fontWeight="700" fill="#5A3226"
          style={{ fontFamily: "var(--font-ruqaa), serif" }}>
          {writing.trim().slice(0, 28)}
        </text>
      )}
    </svg>
  );
}

export default function CakeDesignerClient() {
  const [size, setSize] = useState(SIZES[1]);
  const [flavor, setFlavor] = useState(FLAVORS[0]);
  const [filling, setFilling] = useState(FILLINGS[0]);
  const [toppings, setToppings] = useState<string[]>([]);
  const [writing, setWriting] = useState("عيد ميلاد سعيد");
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const total = useMemo(
    () => BASE + size.delta + flavor.delta + filling.delta +
      toppings.reduce((s, id) => s + (TOPPINGS.find((t) => t.id === id)?.price ?? 0), 0),
    [size, flavor, filling, toppings],
  );

  const chip = (active: boolean) =>
    `min-h-11 rounded-full border px-4 py-2 text-start font-semibold transition ${active ? "border-deep bg-deep text-[#FFF3D6]" : "border-line bg-surface hover:border-terra"}`;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!date) errs.date = "اختار تاريخ المناسبة.";
    else if (date < todayISO()) errs.date = "تاريخ المناسبة لازم يكون من النهاردة أو بعده.";
    if (name.trim().length < 2) errs.name = "اكتب الاسم بالكامل.";
    if (!validMobile(mobile)) errs.mobile = "اكتب رقم موبايل مصري صحيح من ١١ رقم يبدأ بـ 01.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const toppingNames = toppings.map((id) => TOPPINGS.find((t) => t.id === id)?.name).filter(Boolean).join("، ") || "بدون إضافات";
    const text = [
      "طلب تصميم تورتة من موقع المذاق الملكي 🎂",
      `الاسم: ${name.trim()}`,
      `الموبايل: ${mobile.trim()}`,
      `تاريخ المناسبة: ${date}`,
      `الحجم: ${size.name}`,
      `النكهة: ${flavor.name}`,
      `الحشو: ${filling.name}`,
      `إضافات: ${toppingNames}`,
      writing.trim() ? `الكتابة على التورتة: ${writing.trim()}` : "بدون كتابة على التورتة",
      `السعر التقديري: ${money(total)} (يتأكد واتساب قبل التنفيذ)`,
      "التوصيل أو الاستلام داخل مغاغة — نتفق على التفاصيل والدفع (كاش / فودافون كاش / إنستا باي) واتساب.",
    ].join("\n");
    window.open(whatsappLink(text), "_blank", "noreferrer");
    setSent(true);
  }

  return (
    <section className="mx-auto w-[min(1180px,100%-32px)] py-10">
      <h1 className="font-display text-4xl leading-tight text-deep dark:text-sand sm:text-5xl">🎂 صمّم تورتتك</h1>
      <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">
        تورتة المذاق الملكي الأساسية بـ٤٥٠ جنيه، وانت شكّلها على ذوقك: الحجم والنكهة والحشو والكتابة، والسعر بيتحسب قدامك لحظة بلحظة.
      </p>

      <form onSubmit={submit} noValidate className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <fieldset className="rounded-[18px] border border-line bg-surface p-5">
            <legend className="px-2 font-display text-2xl">الحجم</legend>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <button key={s.id} type="button" aria-pressed={size.id === s.id} onClick={() => setSize(s)} className={chip(size.id === s.id)}>
                  {s.name}{s.delta !== 0 ? ` (${s.delta > 0 ? "+" : "−"}${money(Math.abs(s.delta))})` : ""}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="rounded-[18px] border border-line bg-surface p-5">
            <legend className="px-2 font-display text-2xl">النكهة</legend>
            <div className="flex flex-wrap gap-2">
              {FLAVORS.map((f) => (
                <button key={f.id} type="button" aria-pressed={flavor.id === f.id} onClick={() => setFlavor(f)} className={chip(flavor.id === f.id)}>
                  <span aria-hidden="true" className="me-2 inline-block h-4 w-4 rounded-full border border-black/10 align-[-2px]" style={{ background: f.accent }} />
                  {f.name}{f.delta ? ` (+${money(f.delta)})` : ""}
                </button>
              ))}
            </div>
            <p className={`${labelCls} mt-6`}>الحشو</p>
            <div className="flex flex-wrap gap-2">
              {FILLINGS.map((f) => (
                <button key={f.id} type="button" aria-pressed={filling.id === f.id} onClick={() => setFilling(f)} className={chip(filling.id === f.id)}>
                  {f.name}{f.delta ? ` (+${money(f.delta)})` : ""}
                </button>
              ))}
            </div>
            <p className={`${labelCls} mt-6`}>إضافات تبهّر</p>
            <div className="flex flex-wrap gap-2">
              {TOPPINGS.map((t) => {
                const active = toppings.includes(t.id);
                return (
                  <button key={t.id} type="button" aria-pressed={active}
                    onClick={() => setToppings((prev) => active ? prev.filter((x) => x !== t.id) : [...prev, t.id])}
                    className={chip(active)}>
                    {active ? "✓ " : ""}{t.name} (+{money(t.price)})
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="rounded-[18px] border border-line bg-surface p-5">
            <legend className="px-2 font-display text-2xl">المناسبة وبياناتك</legend>
            <div>
              <label className={labelCls} htmlFor="cake-writing">الكتابة على التورتة</label>
              <input id="cake-writing" className={inputCls} value={writing} maxLength={28}
                onChange={(e) => setWriting(e.target.value)} placeholder="مثال: عيد ميلاد سعيد يا سارة" />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls} htmlFor="cake-date">تاريخ المناسبة *</label>
                <input id="cake-date" type="date" min={todayISO()} className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
                {errors.date && <p className={errCls}>{errors.date}</p>}
              </div>
              <div>
                <label className={labelCls} htmlFor="cake-name">الاسم بالكامل</label>
                <input id="cake-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: أحمد محمود" autoComplete="name" />
                {errors.name && <p className={errCls}>{errors.name}</p>}
              </div>
              <div>
                <label className={labelCls} htmlFor="cake-mobile">رقم الموبايل</label>
                <input id="cake-mobile" className={inputCls} value={mobile} inputMode="numeric" dir="ltr" style={{ textAlign: "right" }}
                  onChange={(e) => setMobile(e.target.value.replace(/[^\d]/g, "").slice(0, 11))} placeholder="01xxxxxxxxx" autoComplete="tel" />
                {errors.mobile && <p className={errCls}>{errors.mobile}</p>}
              </div>
            </div>
          </fieldset>
        </div>

        <aside className="rounded-[22px] border border-terra bg-cream p-5 lg:sticky lg:top-32" aria-label="معاينة التورتة والسعر">
          <h2 className="text-center font-display text-2xl text-deep">شكل تورتتك التقريبي</h2>
          <div className="mt-2 overflow-hidden rounded-2xl bg-surface/70 py-3">
            <CakePreview flavor={flavor} size={size} writing={writing} toppings={toppings} />
          </div>
          <dl className="mt-4 space-y-1.5 text-[#6B3A2A]">
            <div className="flex justify-between"><dt>التورتة الأساسية</dt><dd>{money(BASE)}</dd></div>
            <div className="flex justify-between"><dt>{size.name.split(" — ")[0]}</dt><dd>{size.delta === 0 ? "مشمول" : `${size.delta > 0 ? "+" : "−"}${money(Math.abs(size.delta))}`}</dd></div>
            <div className="flex justify-between"><dt>{flavor.name} + {filling.name}</dt><dd>{flavor.delta + filling.delta ? `+${money(flavor.delta + filling.delta)}` : "مشمول"}</dd></div>
            <div className="flex justify-between border-t border-terra/40 pt-3 text-lg font-bold text-deep"><dt>السعر التقديري</dt><dd>{money(total)}</dd></div>
          </dl>
          <button type="submit" className="mt-5 min-h-12 w-full rounded-full bg-[#4C6B2F] font-bold text-white active:scale-[.98]">
            ابعت التصميم واتساب
          </button>
          {sent && <p className="mt-3 text-center font-semibold text-[#4C6B2F]">فتحنا لك واتساب بتصميم التورتة جاهز ✓</p>}
          <p className="mt-3 text-center text-xs leading-6 text-muted">السعر تقديري ويتأكد واتساب قبل التنفيذ. يُفضّل الحجز قبل المناسبة بيوم على الأقل.</p>
        </aside>
      </form>
    </section>
  );
}
